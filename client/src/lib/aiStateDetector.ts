export type AIState = "POSITIVE" | "NEUTRAL" | "NEGATIVE" | "UNKNOWN";

export interface AIMessage {
  message: string;
  state: AIState;
  uiMode?: string;
}

let lastProcessedMessage = "";

export async function fetchAIState(): Promise<AIMessage | null> {
  try {
    const res = await fetch(
      "https://warr.app.n8n.cloud/webhook/latest-message",
    );
    if (!res.ok) return null;

    const data = await res.json();
    if (!data.message) return null;

    const message = data.message.trim();

    // Extract state from first word in brackets
    const stateMatch = message.match(/^\[(POSITIVE|NEUTRAL|NEGATIVE)\]/i);
    const state: AIState = stateMatch
      ? (stateMatch[1].toUpperCase() as AIState)
      : "UNKNOWN";

    return {
      message,
      state,
      uiMode: data.uiMode || null,
    };
  } catch (err) {
    console.error("Failed to fetch AI state:", err);
    return null;
  }
}

export function startAIStateMonitoring(
  onNegativeDetected: () => void,
  intervalMs = 3000,
): () => void {
  const interval = setInterval(async () => {
    const aiMessage = await fetchAIState();

    if (!aiMessage) return;

    // Only process new messages
    if (aiMessage.message === lastProcessedMessage) return;
    lastProcessedMessage = aiMessage.message;

    // Trigger callback on negative state
    if (aiMessage.state === "NEGATIVE") {
      console.log("🚨 Negative state detected:", aiMessage.message);
      onNegativeDetected();
    }
  }, intervalMs);

  // Return cleanup function
  return () => clearInterval(interval);
}

export function resetLastProcessedMessage(): void {
  lastProcessedMessage = "";
}
