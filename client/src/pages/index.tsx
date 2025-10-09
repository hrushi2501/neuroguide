import { useState, useEffect } from "react";

interface MessageData {
  message?: string;
  sentiment?: string;
  uiMode?: string;
}

export default function Home() {
  const [messageData, setMessageData] = useState<MessageData>({});

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/n8n-message");
        const data: MessageData = await res.json();
        if (data.message) setMessageData(data);
      } catch (error) {
        console.error("Failed to fetch message:", error);
      }
    }, 2000); // poll every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">NeuroFin Assistant 💬</h1>
      {messageData.message ? (
        <p className="text-gray-700 text-lg">
          [{messageData.sentiment?.toUpperCase()}] {messageData.message}
        </p>
      ) : (
        <p className="text-gray-400">No messages yet...</p>
      )}
    </div>
  );
}
