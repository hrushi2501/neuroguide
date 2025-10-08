import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, ThumbsUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newPost, setNewPost] = useState("");

  const { data: posts = [] } = useQuery<any[]>({
    queryKey: ["/api/community"],
  });

  const createPost = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("/api/community", "POST", {
        userId: user?.id || "anonymous",
        content,
        anonymous: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      setNewPost("");
      toast({ title: "Post shared with the community!" });
    },
  });

  const handlePost = () => {
    if (!newPost.trim()) return;
    createPost.mutate(newPost);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Community Forum</h1>
        <p className="text-muted-foreground">Share tips, ask questions, and connect with others (anonymously)</p>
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
            <p className="text-xs text-muted-foreground">Your posts are anonymous</p>
            <Button
              onClick={handlePost}
              disabled={createPost.isPending || !newPost.trim()}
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
                      {post.anonymous ? "?" : (post.userId?.[0]?.toUpperCase() || "U")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">
                        {post.anonymous ? "Anonymous" : `User ${post.userId?.slice(0, 6)}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-sm">{post.content}</p>
                    <div className="flex gap-4 pt-2">
                      <Button variant="ghost" size="sm" className="gap-2">
                        <ThumbsUp className="h-4 w-4" />
                        <span className="text-xs">{post.likes || 0}</span>
                      </Button>
                      <Button variant="ghost" size="sm" className="gap-2">
                        <MessageSquare className="h-4 w-4" />
                        <span className="text-xs">Reply</span>
                      </Button>
                    </div>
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
