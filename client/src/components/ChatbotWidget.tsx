import { useEffect } from "react";

export function ChatbotWidget() {
  useEffect(() => {
    // 🟢 Load n8n chat stylesheet
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css";
    document.head.appendChild(link);

    // 🟢 Create an isolated container for chat
    const chatContainer = document.createElement("div");
    chatContainer.id = "n8n-chat-container";
    document.body.appendChild(chatContainer);

    // 🟢 Inject n8n chat script
    const script = document.createElement("script");
    script.type = "module";
    script.textContent = `
      import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';
      createChat({
        webhookUrl: 'https://warr.app.n8n.cloud/webhook/c0784b91-0178-46e9-b23b-cbd1d564c2f4/chat',
        target: '#n8n-chat-container',
        chatWidth: '380px',
        chatHeight: '520px',
        position: 'bottom-right'
      });
    `;
    document.body.appendChild(script);

    // 🧹 Cleanup safely
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
      const container = document.getElementById("n8n-chat-container");
      if (container && document.body.contains(container)) {
        document.body.removeChild(container);
      }
    };
  }, []);

  // ✅ Don’t render anything
  return null;
}
