import { AIAssistantCard } from "../AIAssistantCard";

export default function AIAssistantCardExample() {
  return (
    <div className="p-6">
      <AIAssistantCard 
        lastMessage="Your grocery spending is 15% higher than last month. Would you like tips to reduce it?"
        onOpenChat={() => console.log("Open chat clicked")}
      />
    </div>
  );
}
