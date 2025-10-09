import type { NextApiRequest, NextApiResponse } from "next";

interface MessageData {
  message?: string;
  sentiment?: string;
  uiMode?: string;
}

let latestMessage: MessageData = {};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "POST") {
    latestMessage = req.body;
    return res.status(200).json({ success: true });
  }

  if (req.method === "GET") {
    return res.status(200).json(latestMessage);
  }

  res.status(405).json({ error: "Method not allowed" });
}
