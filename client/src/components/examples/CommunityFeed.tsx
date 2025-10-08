import { CommunityFeed } from "../CommunityFeed";

export default function CommunityFeedExample() {
  const posts = [
    {
      id: "1",
      author: "Sarah M.",
      content: "Finally hit my savings goal! Tracking expenses daily really helped. Anyone else find the heatmap view useful?",
      likes: 12,
      comments: 3,
      anonymous: false
    },
    {
      id: "2",
      author: "Anonymous",
      content: "The panic button feature helped me during a stressful moment. Thank you for including this.",
      likes: 28,
      comments: 7,
      anonymous: true
    },
    {
      id: "3",
      author: "Alex K.",
      content: "Budget forecast was spot-on this month. The AI assistant suggestions are actually helpful!",
      likes: 15,
      comments: 2,
      anonymous: false
    }
  ];

  return (
    <div className="p-6">
      <CommunityFeed posts={posts} />
    </div>
  );
}
