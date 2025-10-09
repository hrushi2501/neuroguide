import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Users } from "lucide-react";

interface Post {
  id: string;
  author: string;
  content: string;
  likes: number;
  comments: number;
  anonymous: boolean;
}

interface CommunityFeedProps {
  posts: Post[];
}

export function CommunityFeed({ posts: initialPosts }: CommunityFeedProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p)),
    );
  };

  return (
    <Card className="h-full" data-testid="card-community-feed">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">Community</CardTitle>
        <Users className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      <CardContent className="space-y-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="p-4 rounded-lg border hover:shadow-md transition-shadow"
            data-testid={`post-${post.id}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold">
                {post.anonymous
                  ? "?"
                  : post.author
                    ? post.author.charAt(0)
                    : "?"}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {post.anonymous ? "Anonymous" : post.author || "Unknown"}
                </p>
              </div>
              {post.anonymous && (
                <Badge variant="outline" className="text-xs">
                  Anon
                </Badge>
              )}
            </div>

            <p className="text-sm mb-3">{post.content}</p>

            <div className="flex items-center gap-4">
              <Button
                size="sm"
                variant="ghost"
                className="h-9 gap-1"
                onClick={() => handleLike(post.id)}
                data-testid={`button-like-${post.id}`}
              >
                <Heart className="h-3 w-3" />
                <span className="text-xs">{post.likes}</span>
              </Button>

              <Button
                size="sm"
                variant="ghost"
                className="h-9 gap-1"
                data-testid={`button-comment-${post.id}`}
              >
                <MessageCircle className="h-3 w-3" />
                <span className="text-xs">{post.comments}</span>
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
