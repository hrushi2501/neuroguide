import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { BudgetForecast } from "@/components/BudgetForecast";
import { TransactionList } from "@/components/TransactionList";
import { FinanceSummaryCard } from "@/components/FinanceSummaryCard";

export default function FinancesPage() {
  const { user } = useAuth();
  
  const { data: transactions = [] } = useQuery<any[]>({
    queryKey: ["/api/transactions", user?.id],
    enabled: !!user?.id,
  });

  const { data: profile } = useQuery<any>({
    queryKey: ["/api/profile", user?.id],
    enabled: !!user?.id,
  });

  // Calculate financial summary
  const totalExpenses = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const monthlyIncome = (profile?.monthlyIncome as number) || 0;
  const balance = monthlyIncome - totalExpenses;

  // Prepare forecast data
  const forecastData = transactions.slice(0, 5).map((t, i) => ({
    month: new Date(t.date).toLocaleDateString('en-US', { month: 'short' }),
    spending: parseFloat(t.amount),
    forecast: parseFloat(t.amount) * 1.1,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Finances</h1>
        <p className="text-muted-foreground">Manage your budget, track transactions, and view financial summaries</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Finance Summary */}
        <FinanceSummaryCard 
          balance={balance} 
          income={monthlyIncome} 
          expenses={totalExpenses}
          trend="up"
        />

        {/* Budget Forecast */}
        <BudgetForecast data={forecastData} />

        {/* Transaction List */}
        <TransactionList transactions={transactions} />
      </div>
    </div>
  );
}
