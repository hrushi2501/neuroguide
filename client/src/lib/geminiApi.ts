import { localStorageManager } from "./localStorage";
import type { Transaction } from "@shared/schema";

interface ChatResponse {
  response: string;
  stressDetected: boolean;
}

function detectStress(message: string): boolean {
  const stressKeywords = [
    "panic",
    "anxiety",
    "overwhelm",
    "stressed",
    "worried",
    "scared",
    "afraid",
    "nervous",
    "help me",
    "can't handle",
    "too much",
  ];
  const lower = message.toLowerCase();
  return stressKeywords.some((k) => lower.includes(k));
}

export async function sendChatMessage(
  message: string,
  conversationHistory: { role: string; content: string }[],
): Promise<ChatResponse> {
  const stressDetected = detectStress(message);
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        conversationHistory,
        userId: localStorageManager.getUserId() || "demo",
        transactions: localStorageManager.getTransactions(),
        income: localStorageManager.getProfile()?.baselineIncome || null,
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      response: data.response || "I couldn't get a proper reply from the AI.",
      stressDetected,
    };
  } catch (err) {
    console.error("Gemini API failed:", err);
    return {
      response:
        "I'm here to help! Right now, the AI assistant isn't reachable, but you can still check your Finances or Insights page.",
      stressDetected,
    };
  }
}
