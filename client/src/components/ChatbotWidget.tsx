import { useEffect, useState } from "react";
import { Bot, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // 🟢 Load n8n chat stylesheet
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css";
    document.head.appendChild(link);

    // 🟢 Hide default n8n floating chat button
    const style = document.createElement("style");
    style.textContent = `
      n8n-chat-widget,
      #n8n-chat-button {
        display: none !important;
      }
    `;
    document.head.appendChild(style);

    // 🟢 Inject n8n chat script
    const script = document.createElement("script");
    script.type = "module";
    script.textContent = `
      import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';
      createChat({
        webhookUrl: 'https://warr.app.n8n.cloud/webhook/c0784b91-0178-46e9-b23b-cbd1d564c2f4/chat'
      });
    `;
    document.body.appendChild(script);

    // 🧹 Cleanup
    return () => {
      document.body.removeChild(script);
      document.head.removeChild(link);
      document.head.removeChild(style);
    };
  }, [isOpen]);

  return (
    <>
      {/* 🟣 Floating Button */}
      {!isOpen && (
        <Button
          size="icon"
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50 bg-primary text-primary-foreground"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI assistant"
          data-testid="button-chatbot"
        >
          <Bot className="h-6 w-6" />
        </Button>
      )}

      {/* 💬 Animated Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Card className="fixed bottom-6 right-6 w-96 h-[500px] shadow-xl z-50 flex flex-col overflow-hidden border-2 border-primary/20 bg-background">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b bg-primary/5">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  <span className="font-semibold text-primary">
                    AI Assistant
                  </span>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Chat"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* n8n Chat Container */}
              <div id="n8n-chat" className="flex-1 overflow-y-auto" />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
