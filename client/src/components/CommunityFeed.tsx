import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowBigUp, ArrowBigDown, MessageSquare, Plus, Minus } from "lucide-react";
import React, { useState, useMemo } from "react";
import type { CommunityPost, CommunityReply } from "@shared/schema";

const countAllReplies = (replies: CommunityReply[]): number => {
  let count = replies.length;
  for (const reply of replies) {
    if (reply.replies && reply.replies.length > 0) {
      count += countAllReplies(reply.replies);
    }
  }
  return count;
};

const MAX_VISIBLE_DEPTH = 2;

interface ReplyProps {
  reply: CommunityReply;
  onVote: (itemId: string, direction: 'up' | 'down') => void;
  onAddReply: (parentId: string, postId: string, content: string) => void;
  currentDepth: number;
}

function Reply({ reply, onVote, onAddReply, currentDepth }: ReplyProps) {
  const [replyBoxVisible, setReplyBoxVisible] = useState(false);
  const [newReplyContent, setNewReplyContent] = useState("");
  const [isExpanded, setIsExpanded] = useState(currentDepth < MAX_VISIBLE_DEPTH);

  const hasNestedReplies = reply.replies && reply.replies.length > 0;
  const hiddenRepliesCount = useMemo(() => hasNestedReplies ? countAllReplies(reply.replies) : 0, [reply.replies]);

  const handleReplySubmit = () => {
    if (!newReplyContent.trim()) return;
    onAddReply(reply.id, reply.postId, newReplyContent);
    setNewReplyContent("");
    setReplyBoxVisible(false);
    setIsExpanded(true);
  };

  return (
    <div className="flex gap-2 pt-3">
      <div className="flex flex-col items-center">
        {hasNestedReplies ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 hover:bg-muted/50 flex-shrink-0"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          </Button>
        ) : (
          <div className="h-5 w-5 flex-shrink-0"></div>
        )}
        <div className="w-px flex-grow bg-border my-1"></div>
      </div>

      <div className="flex-1">
        <div className="text-xs text-muted-foreground flex items-center">
          <span>Anonymous</span>
          <span className="mx-1">•</span>
          <span>{new Date(reply.createdAt).toLocaleDateString()}</span>
          {!isExpanded && hasNestedReplies && (
            <>
              <span className="mx-1">•</span>
              <button className="text-xs text-muted-foreground hover:underline" onClick={() => setIsExpanded(true)}>
                [{hiddenRepliesCount} more {hiddenRepliesCount === 1 ? 'reply' : 'replies'}]
              </button>
            </>
          )}
        </div>
        <p className="text-sm py-1">{reply.content}</p>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onVote(reply.id, 'up')}>
            <ArrowBigUp className={`h-4 w-4 ${reply.voted === 'up' ? 'text-green-500' : ''}`} />
          </Button>
          <span className="text-xs font-bold">{reply.score}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onVote(reply.id, 'down')}>
            <ArrowBigDown className={`h-4 w-4 ${reply.voted === 'down' ? 'text-red-500' : ''}`} />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 gap-1" onClick={() => setReplyBoxVisible(!replyBoxVisible)}>
            <MessageSquare className="h-3 w-3" />
            <span className="text-xs">Reply</span>
          </Button>
        </div>

        {replyBoxVisible && (
          <div className="space-y-2 pt-2">
            <Textarea placeholder="Write a reply..." value={newReplyContent} onChange={(e) => setNewReplyContent(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setReplyBoxVisible(false)}>Cancel</Button>
              <Button size="sm" onClick={handleReplySubmit} disabled={!newReplyContent.trim()}>Post Reply</Button>
            </div>
          </div>
        )}

        {isExpanded && hasNestedReplies && (
          <div className="space-y-2">
            {reply.replies.map(nestedReply => (
              <Reply key={nestedReply.id} reply={nestedReply} onVote={onVote} onAddReply={onAddReply} currentDepth={currentDepth + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface PostCardProps {
  post: CommunityPost;
  onVote: (itemId: string, direction: 'up' | 'down') => void;
  onAddReply: (parentId: string, postId: string, content: string) => void;
}

export function CommunityFeed({ post, onVote, onAddReply }: PostCardProps) {
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [replyBoxVisible, setReplyBoxVisible] = useState(false);
  const [newReply, setNewReply] = useState("");

  const handleReplySubmit = () => {
    if (!newReply.trim()) return;
    onAddReply(post.id, post.id, newReply);
    setNewReply("");
    setReplyBoxVisible(false);
    setCommentsVisible(true);
  };

  return (
    <Card data-testid={`post-${post.id}`}>
      <div className="flex">
        <div className="flex flex-col items-center p-2 bg-muted/50 rounded-l-lg">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onVote(post.id, 'up')}>
            <ArrowBigUp className={`h-5 w-5 ${post.voted === 'up' ? 'text-green-500' : ''}`} />
          </Button>
          <span className="text-sm font-bold my-1">{post.score}</span>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onVote(post.id, 'down')}>
            <ArrowBigDown className={`h-5 w-5 ${post.voted === 'down' ? 'text-red-500' : ''}`} />
          </Button>
        </div>

        <CardContent className="pt-4 flex-1">
          <p className="text-xs text-muted-foreground">Posted by Anonymous • {new Date(post.createdAt).toLocaleDateString()}</p>
          <p className="text-lg font-medium my-2">{post.content}</p>
          {post.imageUrl && (
            <div className="rounded-lg overflow-hidden border my-2"><img src={post.imageUrl} alt="Community post content" className="w-full h-auto object-cover" /></div>
          )}

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground" onClick={() => setCommentsVisible(!commentsVisible)}>
              <MessageSquare className="h-4 w-4" />
              <span className="text-xs">{post.commentsCount || 0} Comments</span>
            </Button>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-muted-foreground" onClick={() => setReplyBoxVisible(!replyBoxVisible)}>
              <span className="text-xs">Add Comment</span>
            </Button>
          </div>

          {replyBoxVisible && (
            <div className="space-y-2 pt-4">
              <Textarea placeholder="Add a comment..." value={newReply} onChange={(e) => setNewReply(e.target.value)} />
              <div className="flex justify-end"><Button size="sm" onClick={handleReplySubmit} disabled={!newReply.trim()}>Post Comment</Button></div>
            </div>
          )}

          {commentsVisible && (
            <div className="pt-2">
              {post.replies?.map(reply => (
                <div key={reply.id} className="border-t first:border-t-0">
                  <Reply reply={reply} onVote={onVote} onAddReply={onAddReply} currentDepth={0} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </div>
    </Card>
  );
}