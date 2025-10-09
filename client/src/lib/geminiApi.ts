import { GoogleGenerativeAI } from "@google/generative-ai";
import { localStorageManager } from "./localStorage";
import type { Transaction } from "@shared/schema";

const genAI = import.meta.env.VITE_GEMINI_API_KEY
  ? new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)
  : null;

interface ChatResponse {
  response: string;
  stressDetected: boolean;
}

function buildContextPrompt(message: string, transactions: Transaction[], income: string | null): string {
  const recentTransactions = transactions.slice(0, 10);
  
  const transactionSummary = recentTransactions.map(t => {
    const amount = parseFloat(t.amount);
    const type = amount >= 0 ? "income" : "expense";
    return `- ${t.merchant} (${t.category}): $${Math.abs(amount).toFixed(2)} (${type})`;
  }).join('\n');
  
  return `You are an AI financial assistant helping a user with ADHD, dyslexia, or anxiety.
Be empathetic, concise, and supportive. Use simple language.

User's context:
- Monthly income: $${income || 'not specified'}
- Recent transactions:
${transactionSummary}

User message: "${message}"

Provide a helpful, encouraging response focused on their financial wellbeing.`;
}

function detectStress(message: string): boolean {
  const stressKeywords = [
    'panic', 'anxiety', 'overwhelm', 'stressed', 'worried', 'scared',
    'afraid', 'nervous', 'help me', 'can\'t handle', 'too much'
  ];
  
  const lowerMessage = message.toLowerCase();
  return stressKeywords.some(keyword => lowerMessage.includes(keyword));
}

export async function sendChatMessage(
  message: string,
  conversationHistory: { role: string; content: string }[]
): Promise<ChatResponse> {
  const stressDetected = detectStress(message);
  
  if (!genAI) {
    return {
      response: "I'm here to help! While I don't have AI capabilities right now, I can suggest checking your recent transactions in the Finances page or reviewing your insights for spending patterns.",
      stressDetected
    };
  }
  
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    
    const transactions = localStorageManager.getTransactions();
    const profile = localStorageManager.getProfile();
    const income = profile?.baselineIncome || null;
    
    const prompt = buildContextPrompt(message, transactions, income);
    
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    return {
      response,
      stressDetected
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    
    return {
      response: "I'm here to support you! Based on your recent activity, I'd recommend reviewing your spending patterns. Would you like to talk about any specific financial concerns?",
      stressDetected
    };
  }
}
