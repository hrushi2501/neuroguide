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
import type { Profile, Transaction } from "@shared/schema";

export default function InsightsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const loadData = () => {
      const transactionData = localStorageManager.getTransactions();
      const profileData = localStorageManager.getProfile();
      setTransactions(transactionData);
      setProfile(profileData);
    };

    loadData(); // Initial load

    // 🔁 Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "transactions" || e.key === "profile") {
        loadData();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => window.removeEventListener("storage", handleStorageChange);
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

  // Calculate category spending for pie chart
  const categoryData = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .reduce(
      (acc, t) => {
        const category = t.category || "Other";
        const existing = acc.find((item) => item.name === category);
        const value = Math.abs(parseFloat(t.amount));
        if (existing) {
          existing.value += value;
        } else {
          acc.push({ name: category, value });
        }
        return acc;
      },
      [] as Array<{ name: string; value: number }>,
    );

  // Top 5 purchases
  const top5Purchases = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .map((t) => ({ ...t, amount: Math.abs(parseFloat(t.amount)) })) // make amounts positive for display
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Calculate daily budget
  const monthlyIncome = parseFloat(profile?.baselineIncome || "0");
  const dailyBudget = monthlyIncome / 30;

  // Generate heatmap data from transactions
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const heatmapDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dayDate = new Date(currentYear, currentMonth, dayNum);

    // Calculate spending for this day
    const daySpending = transactions
      .filter((t) => {
        const txDate = new Date(t.date);
        return (
          txDate.getDate() === dayNum &&
          txDate.getMonth() === currentMonth &&
          txDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => {
        const amt = parseFloat(t.amount);
        return sum + (amt < 0 ? Math.abs(amt) : 0);
      }, 0);

    return {
      date: dayNum,
      amount: daySpending,
      isOverBudget: daySpending > dailyBudget,
    };
  });

  // Colors for pie chart
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884D8",
    "#82ca9d",
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Insights</h1>
          <p className="text-muted-foreground">
            Visual analytics and spending patterns
          </p>
        </div>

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
                This will reset all demo data including transactions, tasks, and
                profile information. Fresh sample data will be generated. This
                action cannot be undone.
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
      </div>

      {/* AI Insight Box - Prominently at top */}
      <AIInsightBox />

      {/* 2-Column Layout: Pie Chart + Top 5 Purchases */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pie Chart by Category */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">
                No spending data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top 5 Purchases */}
        <Card className="hover-elevate">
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
                top5Purchases.map((tx, index) => (
                  <div
                    key={tx.id}
                    className="flex justify-between items-center p-3 rounded-lg bg-muted/50 hover-elevate"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{tx.merchant}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.category}
                      </p>
                    </div>
                    <p className="font-bold text-lg">
                      ${parseFloat(tx.amount).toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Width: Heatmap and Forecast */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Calendar Heatmap */}
        <div className="flex justify-center lg:justify-start">
          <SpendingHeatmap
            month={new Date(currentYear, currentMonth).toLocaleDateString(
              "en-US",
              { month: "long", year: "numeric" },
            )}
            days={heatmapDays}
            dailyBudget={dailyBudget}
          />
        </div>

        {/* Budget Forecast */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-chart-2" />
              Budget Forecast (Next Month)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-4">
                Based on current spending patterns:
              </p>
              <p className="text-4xl font-bold text-primary mb-2">
                $
                {(
                  transactions.reduce(
                    (sum, t) => sum + parseFloat(t.amount),
                    0,
                  ) * 1.1
                ).toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground">
                Estimated next month (10% buffer)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
