import { useState, useEffect } from "react";
import { Header } from "./Header";
import { NavigationTabs } from "./NavigationTabs";
import { CalmModePopup } from "@/components/CalmModePopup";
import { FinanceSummaryCard } from "./FinanceSummaryCard";
import { TaskOverviewCard } from "./TaskOverviewCard";
import { AIAssistantCard } from "./AIAssistantCard";
import { TransactionList } from "./TransactionList";
import { BudgetForecast } from "./BudgetForecast";
import { SpendingHeatmap } from "./SpendingHeatmap";
import { CommunityFeed } from "./CommunityFeed";
import { PanicButton } from "./PanicButton";
import { PanicOverlay } from "./PanicOverlay";
import { ChatbotWidget } from "./ChatbotWidget";
import { UIModeSelector } from "./UIModeSelector";
import { useTheme } from "@/lib/theme-provider";
import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import type { Transaction, Task, EmergencyContact } from "@shared/schema";

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("home");
  const [panicOverlayOpen, setPanicOverlayOpen] = useState(false);
  const [stressDetected, setStressDetected] = useState(false);
  const { uiMode, setUIMode } = useTheme();
  const { user } = useAuth();

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions", { userId: user?.id, limit: 10 }],
    enabled: !!user?.id,
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks", { userId: user?.id }],
    enabled: !!user?.id,
  });

  const { data: emergencyContacts = [] } = useQuery<EmergencyContact[]>({
    queryKey: ["/api/emergency-contacts", { userId: user?.id }],
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (stressDetected && uiMode !== "simplify") {
      setUIMode("simplify");
    }
  }, [stressDetected, uiMode, setUIMode]);

  const balance = 5420;
  const income = 3500;
  const expenses = transactions
    .slice(0, 30)
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const trend = expenses < income * 0.7 ? "up" : "down";

  const formattedTasks = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    completed: t.status === "done",
  }));

  const formattedTransactions = transactions.map((t) => ({
    id: t.id,
    date: new Date(t.date),
    merchant: t.merchant,
    amount: parseFloat(t.amount),
    category: t.category || "Other",
    note: t.note || undefined,
  }));

  const forecastData = [
    { month: "May", spending: 1800 },
    { month: "Jun", spending: 2100 },
    { month: "Jul", spending: 1950 },
    { month: "Aug", spending: 2200 },
    { month: "Sep", spending: expenses },
    { month: "Oct", spending: 0, forecast: Math.round(expenses * 1.05) },
  ];

  const generateHeatmapDays = () => {
    const days = [];
    const dailySpending: { [key: number]: number } = {};

    transactions.forEach((t) => {
      const day = new Date(t.date).getDate();
      dailySpending[day] = (dailySpending[day] || 0) + parseFloat(t.amount);
    });

    for (let i = 1; i <= 31; i++) {
      days.push({
        date: i,
        amount: dailySpending[i] || 0,
        isOverBudget: (dailySpending[i] || 0) > 100,
      });
    }
    return days;
  };

  const communityPosts = [
    {
      id: "1",
      author: "Sarah M.",
      content:
        "Finally hit my savings goal! Tracking expenses daily really helped.",
      likes: 12,
      comments: 3,
      anonymous: false,
    },
    {
      id: "2",
      author: "Anonymous",
      content: "The panic button helped me during a stressful moment. Thank you.",
      likes: 28,
      comments: 7,
      anonymous: true,
    },
  ];

  const showSimplified = uiMode === "simplify";

  const handlePanicClick = () => setPanicOverlayOpen(true);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <NavigationTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onPanicClick={handlePanicClick}
      />

      <CalmModePopup />

      <main className="container mx-auto px-6 py-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Dashboard</h2>
          <UIModeSelector />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <FinanceSummaryCard
            balance={balance}
            income={income}
            expenses={expenses}
            trend={trend}
          />
          <TaskOverviewCard
            tasks={
              formattedTasks.length > 0
                ? formattedTasks
                : [
                    { id: "1", title: "Review monthly budget", completed: false },
                    { id: "2", title: "Pay electricity bill", completed: false },
                  ]
            }
          />
          <AIAssistantCard
            lastMessage="Your grocery spending is 15% higher than last month. Would you like tips?"
            onOpenChat={() => console.log("Open chat")}
          />

          {!showSimplified && (
            <>
              <TransactionList
                transactions={
                  formattedTransactions.length > 0
                    ? formattedTransactions.slice(0, 4)
                    : [
                        {
                          id: "1",
                          date: new Date(),
                          merchant: "Sample Store",
                          amount: 50,
                          category: "Shopping",
                        },
                      ]
                }
              />
              <BudgetForecast data={forecastData} />
              <SpendingHeatmap
                month="October 2025"
                days={generateHeatmapDays()}
                dailyBudget={70}
              />
            </>
          )}

          {uiMode === "visual" && (
            <div className="lg:col-span-3">
              <CommunityFeed posts={communityPosts} />
            </div>
          )}
        </div>
      </main>

      <PanicButton onClick={handlePanicClick} />
      <PanicOverlay
        open={panicOverlayOpen}
        onClose={() => setPanicOverlayOpen(false)}
        contacts={emergencyContacts.map((c) => ({
          ...c,
          email: c.email || undefined,
          methodPreference: c.methodPreference || undefined,
        }))}
      />

      <ChatbotWidget onStressDetected={setStressDetected} />
    </div>
  );
}
