import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";

interface FinanceSummaryCardProps {
  balance: number;
  income: number;
  expenses: number;
  trend: "up" | "down";
}

export function FinanceSummaryCard({ balance, income, expenses, trend }: FinanceSummaryCardProps) {
  return (
    <Card className="h-full" data-testid="card-finance-summary">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">Finance Summary</CardTitle>
        <DollarSign className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">Current Balance</p>
          <p className="text-3xl font-bold" data-testid="text-balance">
            ${balance.toLocaleString()}
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Income</p>
            <p className="text-lg font-semibold text-chart-2" data-testid="text-income">
              +${income.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expenses</p>
            <p className="text-lg font-semibold text-chart-3" data-testid="text-expenses">
              -${expenses.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {trend === "up" ? (
            <>
              <TrendingUp className="h-4 w-4 text-chart-2" />
              <span className="text-chart-2">Spending under control</span>
            </>
          ) : (
            <>
              <TrendingDown className="h-4 w-4 text-chart-3" />
              <span className="text-chart-3">Watch your spending</span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
