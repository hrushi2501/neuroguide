import { ChatbotWidget } from "../ChatbotWidget";

export default function ChatbotWidgetExample() {
  return (
    <div className="p-6 h-screen relative">
      <p className="text-muted-foreground">
        Chatbot widget appears in bottom-right corner
      </p>
      <ChatbotWidget />
    </div>
  );
}
