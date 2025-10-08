import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  
  const { data: profile } = useQuery<any>({
    queryKey: ["/api/profile", user?.id],
    enabled: !!user?.id,
  });

  const { data: transactions = [] } = useQuery<any[]>({
    queryKey: ["/api/transactions", user?.id],
    enabled: !!user?.id,
  });

  // Calculate financial summary
  const totalExpenses = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const monthlyIncome = (profile?.monthlyIncome as number) || 0;
  const balance = monthlyIncome - totalExpenses;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold">Welcome to FinGuide</h1>
        <p className="text-lg text-muted-foreground">
          Your neurodivergent-first financial companion. Manage your finances with clarity, reduce overwhelm, and gain insights tailored to your needs.
        </p>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-balance">
              ${balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {balance >= 0 ? "Positive" : "Negative"} balance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-income">
              ${monthlyIncome.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              From profile settings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-expenses">
              ${totalExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {transactions.length} transactions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Introduction Content */}
      <Card>
        <CardHeader>
          <CardTitle>How FinGuide Helps You</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">🧠 Neurodivergent-First Design</h3>
            <p className="text-sm text-muted-foreground">
              Customizable interface with adjustable fonts, themes, motion settings, and stress-adaptive features.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">💰 Smart Financial Tracking</h3>
            <p className="text-sm text-muted-foreground">
              AI-powered transaction categorization, budget forecasting, and visual insights to help you understand your spending.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">🤖 AI Assistant</h3>
            <p className="text-sm text-muted-foreground">
              Chat with our Gemini-powered assistant for financial advice, stress detection, and personalized guidance.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">❤️ Panic Mode</h3>
            <p className="text-sm text-muted-foreground">
              Access emergency contacts and calming resources instantly when you feel overwhelmed.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
