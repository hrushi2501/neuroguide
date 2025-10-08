import { useState } from "react";
import { Header } from "./Header";
import { NavigationTabs } from "./NavigationTabs";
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

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("home");
  const [panicOverlayOpen, setPanicOverlayOpen] = useState(false);
  const { uiMode } = useTheme();

  // Mock data
  const tasks = [
    { id: "1", title: "Review monthly budget", completed: true },
    { id: "2", title: "Pay electricity bill", completed: false },
    { id: "3", title: "Update savings goal", completed: false },
    { id: "4", title: "Check transaction categories", completed: false },
  ];

  const transactions = [
    { id: "1", date: new Date(2025, 9, 7), merchant: "Whole Foods", amount: 87.50, category: "Food", note: "Weekly groceries" },
    { id: "2", date: new Date(2025, 9, 6), merchant: "Uber", amount: 24.30, category: "Transport" },
    { id: "3", date: new Date(2025, 9, 5), merchant: "Netflix", amount: 15.99, category: "Entertainment" },
    { id: "4", date: new Date(2025, 9, 4), merchant: "Electric Company", amount: 120.00, category: "Bills" },
  ];

  const forecastData = [
    { month: "May", spending: 1800 },
    { month: "Jun", spending: 2100 },
    { month: "Jul", spending: 1950 },
    { month: "Aug", spending: 2200 },
    { month: "Sep", spending: 2080 },
    { month: "Oct", spending: 0, forecast: 2150 },
  ];

  const generateHeatmapDays = () => {
    const days = [];
    for (let i = 1; i <= 31; i++) {
      const amount = Math.random() * 150;
      days.push({ date: i, amount, isOverBudget: amount > 100 });
    }
    return days;
  };

  const communityPosts = [
    {
      id: "1",
      author: "Sarah M.",
      content: "Finally hit my savings goal! Tracking expenses daily really helped.",
      likes: 12,
      comments: 3,
      anonymous: false
    },
    {
      id: "2",
      author: "Anonymous",
      content: "The panic button helped me during a stressful moment. Thank you.",
      likes: 28,
      comments: 7,
      anonymous: true
    },
  ];

  const emergencyContacts = [
    { id: "1", name: "Dr. Sarah Johnson", relation: "Therapist", phone: "+1-555-0123", email: "sarah@therapy.com" },
    { id: "2", name: "Mom", relation: "Family", phone: "+1-555-0456" },
    { id: "3", name: "Crisis Hotline", relation: "24/7 Support", phone: "1-800-273-8255" },
  ];

  const showSimplified = uiMode === "simplify";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="container mx-auto px-6 py-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Dashboard</h2>
          <UIModeSelector />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Row 1 */}
          <FinanceSummaryCard balance={5420} income={3500} expenses={2080} trend="up" />
          <TaskOverviewCard tasks={tasks} />
          <AIAssistantCard 
            lastMessage="Your grocery spending is 15% higher than last month. Would you like tips?"
            onOpenChat={() => console.log("Open chat")}
          />

          {/* Row 2 - Conditional based on UI mode */}
          {!showSimplified && (
            <>
              <TransactionList transactions={transactions} />
              <BudgetForecast data={forecastData} />
              <SpendingHeatmap month="October 2025" days={generateHeatmapDays()} dailyBudget={70} />
            </>
          )}

          {/* Row 3 - Only in visual mode */}
          {uiMode === "visual" && (
            <div className="lg:col-span-3">
              <CommunityFeed posts={communityPosts} />
            </div>
          )}
        </div>
      </main>

      <PanicButton onClick={() => setPanicOverlayOpen(true)} />
      <PanicOverlay 
        open={panicOverlayOpen} 
        onClose={() => setPanicOverlayOpen(false)}
        contacts={emergencyContacts}
      />
      <ChatbotWidget />
    </div>
  );
}
