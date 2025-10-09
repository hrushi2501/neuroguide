import { useAuth } from "@/lib/auth";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { SpendingHeatmap } from "@/components/SpendingHeatmap";
import { AIInsightBox } from "@/components/AIInsightBox";
import { TrendingUp, RotateCcw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import { resetDemoData } from "@/lib/demoData";
import { useCalmMode } from "@/contexts/CalmModeContext";
import type { Profile, Transaction } from "@shared/schema";

const formatDateLocal = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};

export default function InsightsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isCalmMode } = useCalmMode();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const transactionData = localStorageManager.getTransactions();
    const profileData = localStorageManager.getProfile();
    setTransactions(transactionData || []);
    setProfile(profileData || null);
    setIsLoading(false);
  }, []);

  const handleReset = () => {
    setIsResetting(true);
    resetDemoData();
    setIsDialogOpen(false);

    toast({
      title: "Demo Data Reset",
      description:
        "All demo data has been successfully reset with fresh sample data.",
    });

    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const categoryData = transactions.reduce(
    (acc: Array<{ name: string; value: number }>, t) => {
      const amt = Number(t.amount);
      if (Number.isNaN(amt)) return acc;
      if (amt >= 0) return acc;
      const category = t.category || "Other";
      const existing = acc.find((item) => item.name === category);
      const abs = Math.abs(amt);
      if (existing) existing.value += abs;
      else acc.push({ name: category, value: abs });
      return acc;
    },
    [],
  );

  const top5Purchases = [...transactions]
    .filter((t) => {
      const amt = Number(t.amount);
      return !Number.isNaN(amt) && amt < 0;
    })
    .sort((a, b) => Math.abs(Number(b.amount)) - Math.abs(Number(a.amount)))
    .slice(0, 5);

  const monthlyIncome = Number(profile?.baselineIncome ?? 0) || 0;
  const dailyBudget = monthlyIncome / 30;

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const transactionsByDate: Record<string, number> = {};
  transactions.forEach((t) => {
    const txDate = new Date(t.date);
    const amt = Number(t.amount);
    if (Number.isNaN(amt)) return;
    if (
      txDate.getMonth() === currentMonth &&
      txDate.getFullYear() === currentYear
    ) {
      if (amt >= 0) return;
      const key = formatDateLocal(txDate);
      transactionsByDate[key] = (transactionsByDate[key] || 0) + Math.abs(amt);
    }
  });

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const heatmapDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dateObj = new Date(currentYear, currentMonth, i + 1);
    const key = formatDateLocal(dateObj);
    const total = transactionsByDate[key] || 0;
    return {
      date: key,
      amount: total,
      isOverBudget: dailyBudget > 0 ? total > dailyBudget : total > 0,
    };
  });

  // Top 5 high spending days for calm mode
  const topSpendingDays = [...heatmapDays]
    .filter((d) => d.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884D8",
    "#82ca9d",
  ];

  const totalExpenses = transactions
    .filter((t) => !Number.isNaN(Number(t.amount)) && Number(t.amount) < 0)
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

  const totalIncome = transactions
    .filter((t) => !Number.isNaN(Number(t.amount)) && Number(t.amount) > 0)
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const forecastNextMonth = totalExpenses * 1.1;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Insights</h1>
          <p className="text-muted-foreground">
            {isCalmMode
              ? "Your spending patterns"
              : "Visual analytics and spending patterns"}
          </p>
        </div>

        {/* Reset Demo Data - HIDDEN in calm mode */}
        {!isCalmMode && (
          <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" data-testid="button-reset-demo-data">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Demo Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset Demo Data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will reset all demo data including transactions, tasks,
                  and profile information. Fresh sample data will be generated.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-reset">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleReset}
                  disabled={isResetting}
                  data-testid="button-confirm-reset"
                >
                  {isResetting ? "Resetting..." : "Reset Data"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* AI Insight Box */}
      <AIInsightBox />

      {/* 2-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Spending by Category */}
        <Card className={isCalmMode ? "" : "hover:shadow-md transition-shadow"}>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              isCalmMode ? (
                // CALM MODE: Simple list
                <div className="space-y-3">
                  {categoryData
                    .sort((a, b) => b.value - a.value)
                    .map((cat, idx) => (
                      <div
                        key={cat.name}
                        className="flex justify-between items-center p-3 rounded-lg bg-muted/30"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="h-4 w-4 rounded"
                            style={{
                              backgroundColor: COLORS[idx % COLORS.length],
                            }}
                          />
                          <span className="font-medium">{cat.name}</span>
                        </div>
                        <span className="font-bold">
                          ${cat.value.toFixed(2)}
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                // NORMAL MODE: Pie chart
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: any) =>
                        typeof v === "number" ? `${v.toFixed(2)}` : v
                      }
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )
            ) : (
              <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
                No spending data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top 5 Purchases */}
        <Card className={isCalmMode ? "" : "hover:shadow-md transition-shadow"}>
          <CardHeader>
            <CardTitle>Top 5 Biggest Purchases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {top5Purchases.length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  No transactions yet
                </p>
              ) : (
                top5Purchases.map((tx) => (
                  <div
                    key={tx.id}
                    className={`
                      flex justify-between items-center p-3 rounded-lg 
                      ${isCalmMode ? "bg-muted/30" : "bg-muted/50 hover:shadow-md transition-shadow"}
                    `}
                  >
                    <div className="flex-1">
                      <p className="font-medium">
                        {tx.merchant || "Unknown merchant"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.category || "Other"}
                      </p>
                    </div>
                    <p className="font-bold text-lg">
                      ${Math.abs(Number(tx.amount)).toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Width: Heatmap and Forecast */}
      <div className="grid gap-4 lg:grid-cols-2 items-stretch">
        {/* Calendar Heatmap or List */}
        <Card
          className={`w-full h-full flex flex-col justify-between ${isCalmMode ? "" : "hover-elevate"}`}
        >
          <CardHeader className="pb-2 text-center">
            <CardTitle className="text-lg font-semibold">
              {isCalmMode ? "Top Spending Days" : "Monthly Spending Heatmap"}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col items-center justify-center gap-4">
            {isCalmMode ? (
              // CALM MODE: Simple list of top 5 spending days
              <div className="w-full space-y-3">
                {topSpendingDays.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No spending recorded this month
                  </p>
                ) : (
                  topSpendingDays.map((day) => (
                    <div
                      key={day.date}
                      className="flex justify-between items-center p-3 rounded-lg bg-muted/30"
                    >
                      <span className="font-medium">
                        {new Date(day.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="font-bold text-lg">
                        ${day.amount.toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              // NORMAL MODE: Heatmap
              <>
                <SpendingHeatmap
                  month={new Date(currentYear, currentMonth).toLocaleDateString(
                    "en-US",
                    {
                      month: "long",
                      year: "numeric",
                    },
                  )}
                  days={heatmapDays}
                  dailyBudget={dailyBudget}
                />

                <div className="flex flex-col items-center gap-2 mt-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Low</span>
                    <div
                      className="w-40 h-3 rounded-full"
                      style={{
                        background:
                          "linear-gradient(to right, #22c55e, #eab308, #ef4444)",
                      }}
                    />
                    <span>High</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Daily spending intensity (relative to your budget)
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Budget Forecast */}
        <Card
          className={`flex flex-col justify-center w-full h-full text-center ${isCalmMode ? "" : "hover-elevate"}`}
        >
          <CardHeader className="flex flex-col items-center justify-center pb-0">
            <CardTitle className="flex items-center justify-center gap-2 text-center">
              {!isCalmMode && <TrendingUp className="h-5 w-5 text-chart-2" />}
              <span>Budget Forecast (Next Month)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground mb-4">
              Based on current spending patterns:
            </p>
            <p className="text-4xl font-bold text-primary mb-2">
              ${forecastNextMonth.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">
              Estimated next month (10% buffer)
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
