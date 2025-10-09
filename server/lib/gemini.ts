// server/lib/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Request, Response } from "express";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function handleGeminiChat(req: Request, res: Response) {
  try {
    const { message, conversationHistory, transactions, income } = req.body;

    const recent = (transactions || []).slice(0, 10);
    const summary = recent
      .map((t: any) => {
        const amt = parseFloat(t.amount);
        const type = amt >= 0 ? "income" : "expense";
        return `- ${t.merchant} (${t.category}): $${Math.abs(amt).toFixed(2)} (${type})`;
      })
      .join("\n");

    const prompt = `You are an empathetic AI financial assistant for users with ADHD, dyslexia, or anxiety.
Be concise, supportive, and use simple language.

User context:
- Monthly income: $${income || "not specified"}
- Recent transactions:
${summary}

User message: "${message}"
`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const stressKeywords = [
      "panic",
      "stressed",
      "anxiety",
      "worried",
      "scared",
    ];
    const stressDetected = stressKeywords.some((k) =>
      message.toLowerCase().includes(k),
    );

    res.json({ response: text, stressDetected });
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({
      response:
        "I'm having trouble connecting to the AI right now. Please try again later.",
      stressDetected: false,
    });
  }
}
