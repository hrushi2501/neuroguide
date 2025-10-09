import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, ThumbsUp, ThumbsDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { CommunityPost } from "@shared/schema";

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newPost, setNewPost] = useState("");
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  useEffect(() => {
    const postData = localStorageManager.getCommunityPosts();
    setPosts(postData);
    setIsLoading(false);
  }, []);

  const handlePost = () => {
    if (!newPost.trim()) return;

    localStorageManager.addCommunityPost({
      userId: user?.id || null,
      content: newPost,
    });

    setPosts(localStorageManager.getCommunityPosts());
    setNewPost("");
    toast({ title: "Post shared with the community!" });
  };

  const handleVote = (itemId: string, direction: "up" | "down") => {
    const updatedPosts = localStorageManager.vote(itemId, direction);
    setPosts(updatedPosts);
  };

  const handleReply = (postId: string) => {
    if (!replyContent.trim()) return;

    localStorageManager.addReply(postId, postId, replyContent);
    setPosts(localStorageManager.getCommunityPosts());

    setReplyContent("");
    setReplyingTo(null);
    toast({ title: "Reply posted!" });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Community Forum</h1>
        <p className="text-muted-foreground">
          Share tips, ask questions, and connect with others (anonymously)
        </p>
      </div>

      {/* Create Post */}
      <Card>
        <CardHeader>
          <p className="text-sm font-medium">Share your thoughts</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="What's on your mind? Share financial tips, productivity hacks, or ask for advice..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="min-h-[100px]"
            data-testid="textarea-new-post"
          />
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Your posts are anonymous
            </p>
            <Button
              onClick={handlePost}
              disabled={!newPost.trim()}
              data-testid="button-create-post"
            >
              Post
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Community Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No posts yet. Be the first to share!
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id} data-testid={`post-${post.id}`}>
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <Avatar>
                    <AvatarFallback>
                      {!post.userId
                        ? "?"
                        : post.userId[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">
                        {!post.userId
                          ? "Anonymous"
                          : `User ${post.userId.slice(0, 6)}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString()
                          : "Just now"}
                      </p>
                    </div>
                    <p className="text-sm">{post.content}</p>
                    <div className="flex gap-4 pt-2">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleVote(post.id, "up")}
                          className={post.voted === "up" ? "text-primary" : ""}
                          data-testid={`button-upvote-${post.id}`}
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </Button>
                        <span className="text-xs font-medium">
                          {post.score || 0}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleVote(post.id, "down")}
                          className={
                            post.voted === "down" ? "text-destructive" : ""
                          }
                          data-testid={`button-downvote-${post.id}`}
                        >
                          <ThumbsDown className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2"
                        onClick={() =>
                          setReplyingTo(replyingTo === post.id ? null : post.id)
                        }
                        data-testid={`button-reply-${post.id}`}
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span className="text-xs">
                          Reply{" "}
                          {post.commentsCount &&
                            parseInt(post.commentsCount) > 0 &&
                            `(${post.commentsCount})`}
                        </span>
                      </Button>
                    </div>

                    {/* Reply Form */}
                    {replyingTo === post.id && (
                      <div className="mt-4 space-y-2">
                        <Textarea
                          placeholder="Write your reply..."
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          className="min-h-[80px]"
                          data-testid={`textarea-reply-${post.id}`}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyContent("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleReply(post.id)}
                            disabled={!replyContent.trim()}
                            data-testid={`button-submit-reply-${post.id}`}
                          >
                            Reply
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Display Replies */}
                    {post.replies && post.replies.length > 0 && (
                      <div className="mt-4 space-y-3 pl-4 border-l-2 border-muted">
                        {post.replies.map((reply) => (
                          <div key={reply.id} className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {!reply.userId
                                    ? "?"
                                    : reply.userId[0]?.toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <p className="text-xs font-medium">
                                {!reply.userId
                                  ? "Anonymous"
                                  : `User ${reply.userId.slice(0, 6)}`}
                              </p>
                              <span className="text-xs text-muted-foreground">
                                {reply.createdAt
                                  ? new Date(
                                      reply.createdAt,
                                    ).toLocaleDateString()
                                  : "Just now"}
                              </span>
                            </div>
                            <p className="text-sm">{reply.content}</p>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVote(reply.id, "up")}
                                className={
                                  reply.voted === "up" ? "text-primary" : ""
                                }
                              >
                                <ThumbsUp className="h-3 w-3" />
                              </Button>
                              <span className="text-xs">
                                {reply.score || 0}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleVote(reply.id, "down")}
                                className={
                                  reply.voted === "down"
                                    ? "text-destructive"
                                    : ""
                                }
                              >
                                <ThumbsDown className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
