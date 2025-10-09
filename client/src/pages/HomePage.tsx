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
import { useCalmMode } from "@/contexts/CalmModeContext";
import type { Profile, Transaction } from "@shared/schema";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { isCalmMode } = useCalmMode();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [aiChat, setAiChat] = useState<{ message?: string; uiMode?: string }>(
    {},
  );

  useEffect(() => {
    const profileData = localStorageManager.getProfile();
    const transactionData = localStorageManager.getTransactions();
    setProfile(profileData);
    setTransactions(transactionData);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          "https://warr.app.n8n.cloud/webhook/latest-message",
        );
        const data = await res.json();
        if (data.message) {
          setAiChat({ message: data.message, uiMode: data.uiMode });
          if (data.uiMode === "happyMode")
            document.body.style.backgroundColor = "#DFF6E4";
          else if (data.uiMode === "calmMode")
            document.body.style.backgroundColor = "#F0F0F0";
          else if (data.uiMode === "simplifyMode")
            document.body.style.backgroundColor = "#FFF0F0";
        }
      } catch (err) {
        console.error("Failed to fetch AI message:", err);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalExpenses = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  const totalIncome = transactions
    .filter((t) => parseFloat(t.amount) > 0)
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const balance = totalIncome - totalExpenses;
  const monthlyIncome =
    totalIncome > 0 ? totalIncome : parseFloat(profile?.baselineIncome || "0");

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const thisMonthSpending = transactions
    .filter((t) => {
      const txDate = new Date(t.date);
      return (
        txDate.getMonth() === currentMonth &&
        txDate.getFullYear() === currentYear &&
        parseFloat(t.amount) < 0
      );
    })
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  const username = profile?.username || user?.username || "there";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-10 max-w-7xl mx-auto px-4 md:px-8">
      {/* 🌅 Hero Section */}
      <div
        className={`relative overflow-hidden rounded-2xl p-8 md:p-12 ${
          isCalmMode
            ? "bg-muted/30"
            : "bg-gradient-to-br from-primary/10 via-background to-accent/10"
        }`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
              {isCalmMode ? `Hello, ${username}` : `Welcome back, ${username}!`}
              {!isCalmMode && <Hand className="h-8 w-8 text-primary" />}
            </h1>
            <p className="text-lg text-muted-foreground">
              {isCalmMode
                ? "Take a moment to review your finances."
                : "Let's make today a calm and productive one."}
            </p>
          </div>

          {!isCalmMode && (
            <div className="flex gap-4 opacity-80">
              <div className="animate-bounce" style={{ animationDelay: "0s" }}>
                <DollarSign className="h-14 w-14 text-primary" />
              </div>
              <div
                className="animate-bounce"
                style={{ animationDelay: "0.2s" }}
              >
                <BarChart3 className="h-14 w-14 text-chart-4" />
              </div>
              <div
                className="animate-bounce"
                style={{ animationDelay: "0.4s" }}
              >
                <Sparkles className="h-14 w-14 text-primary" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 🤖 AI Assistant Message */}
      {aiChat.message && (
        <Card
          className={`border-2 mb-6 ${
            isCalmMode ? "bg-muted/20" : "bg-primary/10 text-primary"
          }`}
        >
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              NeuroFin Assistant 💬
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-base">{aiChat.message}</p>
          </CardContent>
        </Card>
      )}

      {/* 💰 Quick Stats */}
      <div
        className={`grid gap-6 ${isCalmMode ? "md:grid-cols-2" : "md:grid-cols-3"}`}
      >
        {/* Balance Card */}
        <Card
          className={`border-2 text-center ${isCalmMode ? "" : "hover-elevate transition-all"}`}
        >
          <CardHeader className="flex flex-col items-center pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Balance
            </CardTitle>
            {!isCalmMode && (
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mt-2">
                <PiggyBank className="h-6 w-6 text-primary" />
              </div>
            )}
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="text-3xl font-bold mb-2">${balance.toFixed(2)}</div>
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

        {/* Monthly Income Card (hidden in Calm Mode) */}
        {!isCalmMode && (
          <Card className="border-2 hover-elevate transition-all text-center">
            <CardHeader className="flex flex-col items-center pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                This Month Income
              </CardTitle>
              <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center mt-2">
                <TrendingUp className="h-6 w-6 text-chart-2" />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
              <div className="text-3xl font-bold mb-2 text-chart-2">
                ${monthlyIncome.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                Monthly budget set
              </p>
            </CardContent>
          </Card>
        )}

        {/* Spending Card */}
        <Card
          className={`border-2 text-center ${isCalmMode ? "" : "hover-elevate transition-all"}`}
        >
          <CardHeader className="flex flex-col items-center pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month Spending
            </CardTitle>
            {!isCalmMode && (
              <div className="h-12 w-12 rounded-full bg-chart-3/10 flex items-center justify-center mt-2">
                <DollarSign className="h-6 w-6 text-chart-3" />
              </div>
            )}
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="text-3xl font-bold mb-2">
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
                <span>No monthly budget set</span>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 🚀 Quick Access */}
      <div className="space-y-6 text-center">
        <div className="flex items-center justify-center gap-2">
          {!isCalmMode && <Sparkles className="h-5 w-5 text-primary" />}
          <h2 className="text-2xl font-semibold">Quick Access</h2>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <Button
            size="lg"
            className={`rounded-2xl py-6 px-8 ${
              isCalmMode
                ? "bg-primary text-white"
                : "bg-gradient-to-br from-primary to-primary/80 text-white hover:scale-[1.02] transition-transform"
            }`}
            onClick={() => setLocation("/finances")}
          >
            <DollarSign className="h-8 w-8 mr-2" />
            <span className="font-semibold">Add Transaction</span>
          </Button>

          {!isCalmMode && (
            <Button
              size="lg"
              className="bg-gradient-to-br from-chart-2 to-chart-2/80 text-white rounded-2xl py-6 px-8 hover:scale-[1.02] transition-transform"
              onClick={() => setLocation("/tasks")}
            >
              <CheckSquare className="h-8 w-8 mr-2" />
              <span className="font-semibold">Manage Tasks</span>
            </Button>
          )}

          <Button
            size="lg"
            className={`rounded-2xl py-6 px-8 ${
              isCalmMode
                ? "bg-chart-4 text-white"
                : "bg-gradient-to-br from-chart-4 to-chart-4/80 text-white hover:scale-[1.02] transition-transform"
            }`}
            onClick={() => setLocation("/insights")}
          >
            <BarChart3 className="h-8 w-8 mr-2" />
            <span className="font-semibold">View Insights</span>
          </Button>
        </div>
      </div>

      {/* 🌟 Features Section (Hidden in Calm Mode) */}
      {!isCalmMode && (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">Features</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="hover-elevate flex flex-col items-center justify-center py-6 text-center border-2 rounded-2xl bg-muted/20">
              <Brain className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-base font-semibold">
                Neurodivergent-First Design
              </CardTitle>
            </Card>

            <Card className="hover-elevate flex flex-col items-center justify-center py-6 text-center border-2 rounded-2xl bg-muted/20">
              <Bot className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-base font-semibold">
                AI-Powered Assistant
              </CardTitle>
            </Card>

            <Card className="hover-elevate flex flex-col items-center justify-center py-6 text-center border-2 rounded-2xl bg-muted/20">
              <DollarSign className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-base font-semibold">
                Smart Financial Tracking
              </CardTitle>
            </Card>

            <Card className="hover-elevate flex flex-col items-center justify-center py-6 text-center border-2 rounded-2xl bg-muted/20">
              <Heart className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-base font-semibold">
                Panic Mode Support
              </CardTitle>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
