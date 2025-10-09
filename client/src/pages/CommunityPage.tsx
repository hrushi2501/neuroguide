import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, ThumbsUp, ThumbsDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { CommunityPost, CommunityReply } from "@shared/schema";

interface NestedReply extends CommunityReply {
  replies?: NestedReply[];
}

// Recursive Reply Component
function ReplyComponent({
  reply,
  postId,
  onVote,
  onReplyClick,
  replyingTo,
  replyContent,
  setReplyContent,
  setReplyingTo,
  handleReplySubmit,
  level = 0
}: {
  reply: NestedReply;
  postId: string;
  onVote: (id: string, direction: "up" | "down") => void;
  onReplyClick: (replyId: string) => void;
  replyingTo: string | null;
  replyContent: string;
  setReplyContent: (content: string) => void;
  setReplyingTo: (id: string | null) => void;
  handleReplySubmit: (postId: string, parentId: string) => void;
  level?: number;
}) {
  return (
    <div className={`space-y-2 ${level > 0 ? 'pl-4 border-l-2 border-muted mt-3' : ''}`}>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-xs">
              {!reply.userId ? "?" : reply.userId[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <p className="text-xs font-medium">
            {!reply.userId ? "Anonymous" : `User ${reply.userId.slice(0, 6)}`}
          </p>
          <span className="text-xs text-muted-foreground">
            {reply.createdAt
              ? new Date(reply.createdAt).toLocaleDateString()
              : "Just now"}
          </span>
        </div>
        <p className="text-sm">{reply.content}</p>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVote(reply.id, "up")}
            className={reply.voted === "up" ? "text-primary" : ""}
          >
            <ThumbsUp className="h-3 w-3" />
          </Button>
          <span className="text-xs">{reply.score || 0}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onVote(reply.id, "down")}
            className={reply.voted === "down" ? "text-destructive" : ""}
          >
            <ThumbsDown className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1"
            onClick={() => onReplyClick(reply.id)}
          >
            <MessageSquare className="h-3 w-3" />
            <span className="text-xs">Reply</span>
          </Button>
        </div>

        {/* Reply Form */}
        {replyingTo === reply.id && (
          <div className="mt-2 space-y-2">
            <Textarea
              placeholder="Write your reply..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="min-h-[60px]"
              data-testid={`textarea-reply-${reply.id}`}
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
                onClick={() => handleReplySubmit(postId, reply.id)}
                disabled={!replyContent.trim()}
                data-testid={`button-submit-reply-${reply.id}`}
              >
                Reply
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Nested Replies */}
      {reply.replies && reply.replies.length > 0 && (
        <div className="space-y-2">
          {reply.replies.map((nestedReply) => (
            <ReplyComponent
              key={nestedReply.id}
              reply={nestedReply}
              postId={postId}
              onVote={onVote}
              onReplyClick={onReplyClick}
              replyingTo={replyingTo}
              replyContent={replyContent}
              setReplyContent={setReplyContent}
              setReplyingTo={setReplyingTo}
              handleReplySubmit={handleReplySubmit}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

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

  const handleReplySubmit = (postId: string, parentId: string) => {
    if (!replyContent.trim()) return;

    localStorageManager.addReply(postId, parentId, replyContent);
    setPosts(localStorageManager.getCommunityPosts());

    setReplyContent("");
    setReplyingTo(null);
    toast({ title: "Reply posted!" });
  };

  // Build nested reply structure
  const buildNestedReplies = (replies: CommunityReply[]): NestedReply[] => {
    const replyMap = new Map<string, NestedReply>();
    const rootReplies: NestedReply[] = [];

    // First pass: create all reply objects
    replies.forEach(reply => {
      replyMap.set(reply.id, { ...reply, replies: [] });
    });

    // Second pass: build tree structure
    replies.forEach(reply => {
      const replyNode = replyMap.get(reply.id)!;
      if (reply.parentId && replyMap.has(reply.parentId)) {
        // This is a nested reply
        const parent = replyMap.get(reply.parentId)!;
        if (!parent.replies) parent.replies = [];
        parent.replies.push(replyNode);
      } else {
        // This is a top-level reply (direct reply to post)
        rootReplies.push(replyNode);
      }
    });

    return rootReplies;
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
          posts.map((post) => {
            const nestedReplies = post.replies ? buildNestedReplies(post.replies) : [];
            
            return (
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
                            {post.commentsCount || 0} replies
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
                              onClick={() => handleReplySubmit(post.id, post.id)}
                              disabled={!replyContent.trim()}
                              data-testid={`button-submit-reply-${post.id}`}
                            >
                              Reply
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Display Nested Replies */}
                      {nestedReplies.length > 0 && (
                        <div className="mt-4 space-y-3">
                          {nestedReplies.map((reply) => (
                            <ReplyComponent
                              key={reply.id}
                              reply={reply}
                              postId={post.id}
                              onVote={handleVote}
                              onReplyClick={(replyId) => setReplyingTo(replyingTo === replyId ? null : replyId)}
                              replyingTo={replyingTo}
                              replyContent={replyContent}
                              setReplyContent={setReplyContent}
                              setReplyingTo={setReplyingTo}
                              handleReplySubmit={handleReplySubmit}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
