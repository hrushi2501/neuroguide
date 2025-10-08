import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, TrendingDown, CheckSquare, BarChart3, Bot, PiggyBank, Sparkles } from "lucide-react";
import { useLocation } from "wouter";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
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

  // Get current month's spending
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const thisMonthSpending = transactions
    .filter(t => {
      const txDate = new Date(t.date);
      return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const username = profile?.name || user?.username || "there";

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-background to-accent/10 p-8 md:p-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-welcome">
              Welcome back, {username}! 👋
            </h1>
            <p className="text-lg text-muted-foreground">
              Let's make today great. Your finances are looking good!
            </p>
          </div>
          
          {/* Fun illustration using emoji/icons */}
          <div className="flex gap-4 text-6xl opacity-80">
            <div className="animate-bounce" style={{ animationDelay: '0s', animationDuration: '2s' }}>💰</div>
            <div className="animate-bounce" style={{ animationDelay: '0.2s', animationDuration: '2s' }}>📊</div>
            <div className="animate-bounce" style={{ animationDelay: '0.4s', animationDuration: '2s' }}>✨</div>
          </div>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-2 hover-elevate transition-all" data-testid="card-balance">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Balance</CardTitle>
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

        <Card className="border-2 hover-elevate transition-all" data-testid="card-income">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month Income</CardTitle>
            <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2 text-chart-2" data-testid="text-income">
              ${monthlyIncome.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Monthly budget set
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover-elevate transition-all" data-testid="card-spending">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month Spending</CardTitle>
            <div className="h-12 w-12 rounded-full bg-chart-3/10 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-chart-3" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2" data-testid="text-expenses">
              ${thisMonthSpending.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {monthlyIncome > 0 ? (
                <span className={thisMonthSpending > monthlyIncome ? "text-chart-3" : "text-chart-2"}>
                  {((thisMonthSpending / monthlyIncome) * 100).toFixed(0)}% of budget
                </span>
              ) : (
                <span>{transactions.filter(t => {
                  const txDate = new Date(t.date);
                  return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
                }).length} transactions</span>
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
            className="h-24 flex-col gap-2 bg-gradient-to-br from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground"
            onClick={() => setLocation("/finances")}
            data-testid="button-add-transaction"
          >
            <DollarSign className="h-8 w-8" />
            <span className="font-semibold">Add Transaction</span>
          </Button>

          <Button
            size="lg"
            className="h-24 flex-col gap-2 bg-gradient-to-br from-chart-2 to-chart-2/80 hover:from-chart-2/90 hover:to-chart-2/70 text-white"
            onClick={() => setLocation("/tasks")}
            data-testid="button-add-task"
          >
            <CheckSquare className="h-8 w-8" />
            <span className="font-semibold">Add Task</span>
          </Button>

          <Button
            size="lg"
            className="h-24 flex-col gap-2 bg-gradient-to-br from-chart-4 to-chart-4/80 hover:from-chart-4/90 hover:to-chart-4/70 text-white"
            onClick={() => setLocation("/insights")}
            data-testid="button-view-insights"
          >
            <BarChart3 className="h-8 w-8" />
            <span className="font-semibold">View Insights</span>
          </Button>

          <Button
            size="lg"
            className="h-24 flex-col gap-2 bg-gradient-to-br from-accent/60 to-accent/40 hover:from-accent/70 hover:to-accent/50"
            onClick={() => {
              const chatButton = document.querySelector('[data-testid="button-chatbot"]');
              if (chatButton) {
                (chatButton as HTMLElement).click();
              }
            }}
            data-testid="button-chat-ai"
          >
            <Bot className="h-8 w-8" />
            <span className="font-semibold">Chat with AI</span>
          </Button>
        </div>
      </div>

      {/* Information Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">🧠</span>
              Neurodivergent-First Design
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Customizable interface with adjustable fonts, themes, motion settings, and stress-adaptive features designed specifically for neurodivergent users.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">🤖</span>
              AI-Powered Assistant
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Chat with our Gemini-powered assistant for financial advice, stress detection, and personalized guidance tailored to your needs.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">💰</span>
              Smart Financial Tracking
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              AI-powered transaction categorization, budget forecasting, and visual insights to help you understand your spending patterns.
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">❤️</span>
              Panic Mode Support
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Access emergency contacts and calming resources instantly when you feel overwhelmed. Your well-being comes first.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
