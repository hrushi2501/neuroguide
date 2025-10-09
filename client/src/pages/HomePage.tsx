import { useAuth } from "@/lib/auth";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CheckSquare,
  BarChart3,
  Bot,
  PiggyBank,
  Sparkles,
  Hand,
  Brain,
  Heart,
} from "lucide-react";
import { useLocation } from "wouter";
import { localStorageManager } from "@/lib/localStorage";
import type { Profile, Transaction } from "@shared/schema";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const profileData = localStorageManager.getProfile();
    const transactionData = localStorageManager.getTransactions();
    setProfile(profileData);
    setTransactions(transactionData);
    setIsLoading(false);
  }, []);

  // Calculate financial summary
  const monthlyIncome = parseFloat(profile?.baselineIncome || "0");

  // Sum expenses (negative amounts only)
  const totalExpenses = transactions.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (amount < 0 ? Math.abs(amount) : 0);
  }, 0);

  // Sum income (positive transactions if you want dynamic income)
  const transactionIncome = transactions.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (amount > 0 ? amount : 0);
  }, 0);

  // Use baseline income OR sum of income transactions
  const totalIncome = monthlyIncome > 0 ? monthlyIncome : transactionIncome;

  // Final balance
  const balance = totalIncome - totalExpenses;

  // Get current month's spending
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const thisMonthSpending = transactions
    .filter((t) => {
      const txDate = new Date(t.date);
      return (
        txDate.getMonth() === currentMonth &&
        txDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, t) => {
      const amount = parseFloat(t.amount);
      return sum + (amount < 0 ? Math.abs(amount) : 0);
    }, 0);

  const username = profile?.username || user?.username || "there";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-background to-accent/10 p-8 md:p-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <h1
              className="text-3xl md:text-4xl font-bold flex items-center gap-3"
              data-testid="text-welcome"
            >
              Welcome back, {username}!{" "}
              <Hand className="h-8 w-8 text-primary" />
            </h1>
            <p className="text-lg text-muted-foreground">
              Let's make today great. Your finances are looking good!
            </p>
          </div>

          {/* Fun illustration using icons */}
          <div className="flex gap-4 opacity-80">
            <div
              className="animate-bounce"
              style={{ animationDelay: "0s", animationDuration: "2s" }}
            >
              <DollarSign className="h-16 w-16 text-primary" />
            </div>
            <div
              className="animate-bounce"
              style={{ animationDelay: "0.2s", animationDuration: "2s" }}
            >
              <BarChart3 className="h-16 w-16 text-chart-4" />
            </div>
            <div
              className="animate-bounce"
              style={{ animationDelay: "0.4s", animationDuration: "2s" }}
            >
              <Sparkles className="h-16 w-16 text-primary" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card
          className="border-2 hover-elevate transition-all"
          data-testid="card-balance"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Balance
            </CardTitle>
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <PiggyBank className="h-6 w-6 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2" data-testid="text-balance">
              ${balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              {balance >= 0 ? (
                <>
                  <TrendingUp className="h-3 w-3 text-chart-2" />
                  <span className="text-chart-2">Positive balance</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3 text-chart-3" />
                  <span className="text-chart-3">Needs attention</span>
                </>
              )}
            </p>
          </CardContent>
        </Card>

        <Card
          className="border-2 hover-elevate transition-all"
          data-testid="card-income"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month Income
            </CardTitle>
            <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div
              className="text-3xl font-bold mb-2 text-chart-2"
              data-testid="text-income"
            >
              ${monthlyIncome.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Monthly budget set</p>
          </CardContent>
        </Card>

        <Card
          className="border-2 hover-elevate transition-all"
          data-testid="card-spending"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month Spending
            </CardTitle>
            <div className="h-12 w-12 rounded-full bg-chart-3/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-chart-3" />
            </div>
          </CardHeader>
          <CardContent>
            <div
              className="text-3xl font-bold mb-2"
              data-testid="text-expenses"
            >
              ${thisMonthSpending.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {monthlyIncome > 0 ? (
                <span
                  className={
                    thisMonthSpending > monthlyIncome
                      ? "text-chart-3"
                      : "text-chart-2"
                  }
                >
                  {((thisMonthSpending / monthlyIncome) * 100).toFixed(0)}% of
                  budget
                </span>
              ) : (
                <span>
                  {
                    transactions.filter((t) => {
                      const txDate = new Date(t.date);
                      return (
                        txDate.getMonth() === currentMonth &&
                        txDate.getFullYear() === currentYear
                      );
                    }).length
                  }{" "}
                  transactions
                </span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-semibold">What would you like to do?</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Button
            size="lg"
            className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground"
            onClick={() => setLocation("/finances")}
            data-testid="button-add-transaction"
          >
            <div className="flex flex-col items-center gap-2 py-6">
              <DollarSign className="h-8 w-8" />
              <span className="font-semibold">Add Transaction</span>
            </div>
          </Button>

          <Button
            size="lg"
            className="bg-gradient-to-br from-chart-2 to-chart-2/80 text-white"
            onClick={() => setLocation("/tasks")}
            data-testid="button-add-task"
          >
            <div className="flex flex-col items-center gap-2 py-6">
              <CheckSquare className="h-8 w-8" />
              <span className="font-semibold">Add Task</span>
            </div>
          </Button>

          <Button
            size="lg"
            className="bg-gradient-to-br from-chart-4 to-chart-4/80 text-white"
            onClick={() => setLocation("/insights")}
            data-testid="button-view-insights"
          >
            <div className="flex flex-col items-center gap-2 py-6">
              <BarChart3 className="h-8 w-8" />
              <span className="font-semibold">View Insights</span>
            </div>
          </Button>

          <Button
            size="lg"
            className="bg-gradient-to-br from-accent/60 to-accent/40"
            onClick={() => {
              const chatButton = document.querySelector(
                '[data-testid="button-chatbot"]',
              );
              if (chatButton) {
                (chatButton as HTMLElement).click();
              }
            }}
            data-testid="button-chat-ai"
          >
            <div className="flex flex-col items-center gap-2 py-6">
              <Bot className="h-8 w-8" />
              <span className="font-semibold">Chat with AI</span>
            </div>
          </Button>
        </div>
      </div>

      {/* Information Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-primary" />
              Neurodivergent-First Design
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Customizable interface with adjustable fonts, themes, motion
              settings, and stress-adaptive features designed specifically for
              neurodivergent users.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              AI-Powered Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Chat with our Gemini-powered assistant for financial advice,
              stress detection, and personalized guidance tailored to your
              needs.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-primary" />
              Smart Financial Tracking
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              AI-powered transaction categorization, budget forecasting, and
              visual insights to help you understand your spending patterns.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              Panic Mode Support
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Access emergency contacts and calming resources instantly when you
              feel overwhelmed. Your well-being comes first.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
