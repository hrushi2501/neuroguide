import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface FinanceSummaryCardProps {
  balance: number;
  income: number;
  expenses: number;
  trend: "up" | "down";
  chartData?: { month: string; income: number; expenses: number }[];
}

export function FinanceSummaryCard({
  balance,
  income,
  expenses,
  trend,
  chartData = [],
}: FinanceSummaryCardProps) {
  return (
    <Card className="h-full" data-testid="card-finance-summary">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">
          Finance Summary
        </CardTitle>
        <DollarSign className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div>
          <p className="text-sm text-muted-foreground">Current Balance</p>
          <p className="text-3xl font-bold" data-testid="text-balance">
            ${balance.toLocaleString()}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Income</p>
            <p
              className="text-lg font-semibold text-green-600"
              data-testid="text-income"
            >
              +${income.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expenses</p>
            <p
              className="text-lg font-semibold text-red-600"
              data-testid="text-expenses"
            >
              -${expenses.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Trend indicator */}
        <div className="flex items-center gap-2 text-sm">
          {trend === "up" ? (
            <>
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-green-600">Spending under control</span>
            </>
          ) : (
            <>
              <TrendingDown className="h-4 w-4 text-red-600" />
              <span className="text-red-600">Watch your spending</span>
            </>
          )}
        </div>

        {/* Bar Chart Visualization */}
        {chartData.length > 0 && (
          <div className="h-[240px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} tickMargin={8} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(val) => `$${val}`}
                  domain={[0, "auto"]}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `$${value.toLocaleString()}`,
                    name === "income" ? "Income" : "Expenses",
                  ]}
                />
                <Legend verticalAlign="top" height={36} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#16a34a"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#dc2626"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
