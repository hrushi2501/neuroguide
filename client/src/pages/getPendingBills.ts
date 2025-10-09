// pages/api/getPendingBills.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { localStorageManager } from "@/lib/localStorage";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const allBills = localStorageManager.getBills?.() || [];
  const now = new Date();
  const upcomingBills = allBills.filter((b) => {
    const due = new Date(b.dueDate);
    const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return !b.paid && diffDays <= 2 && diffDays >= 0;
  });
  res.status(200).json(upcomingBills);
}