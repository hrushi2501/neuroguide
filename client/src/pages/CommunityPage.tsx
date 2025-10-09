import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "../lib/localStorage";
import type { CommunityPost } from "@shared/schema";
import { CommunityFeed } from "@/components/CommunityFeed";
import { X, Image as ImageIcon } from "lucide-react";

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

export default function CommunityPage() {
  const { toast } = useToast();
  const [newPostContent, setNewPostContent] = useState("");
  const [postImage, setPostImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPosts(localStorageManager.getCommunityPosts());
    setIsLoading(false);
  }, []);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPostImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!newPostContent.trim()) return;
    localStorageManager.addCommunityPost({
      content: newPostContent,
    });
    setPosts(localStorageManager.getCommunityPosts());
    setNewPostContent("");
    setPostImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast({ title: "Post shared!" });
  };

  const handleVote = async (itemId: string, direction: "up" | "down") => {
    await storage.updateVote(itemId, direction);
    const updated = await storage.getCommunityPosts();
    setPosts(updated);
  };

  const handleAddReply = async (parentId: string | null, postId: string, content: string) => {
    await storage.addReply(postId, parentId, content);
    const updated = await storage.getCommunityPosts();
    setPosts(updated);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto py-8">
      {/* Create Post Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create a New Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What's on your mind?"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            className="min-h-[120px] text-base"
          />
          {imagePreview && (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Selected preview"
                className="rounded-lg max-h-60 w-auto border"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-7 w-7"
                onClick={() => {
                  setPostImage(null);
                  setImagePreview(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="h-4 w-4 mr-2" /> Add Image
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/png, image/jpeg, image/gif"
              onChange={handleImageSelect}
            />
            <Button onClick={handlePost} disabled={!newPostContent.trim()}>
              Post Anonymously
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Community Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Be the first to share your thoughts!
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <CommunityFeed
              key={post.id}
              post={post}
              onVote={handleVote}
              onAddReply={handleAddReply}
            />
          ))
        )}
      </div>
    </div>
  );
}
