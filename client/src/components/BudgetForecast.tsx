import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BudgetForecastProps {
  data: { month: string; spending: number; forecast?: number }[];
}

export function BudgetForecast({ data }: BudgetForecastProps) {
  // 🧠 Generate future months dynamically if all month labels are the same
  const now = new Date();
  const enrichedData = data.map((item, index) => {
    const futureDate = new Date(now.getFullYear(), now.getMonth() + index, 1);
    const label = futureDate.toLocaleString("default", { month: "short" }); // e.g., Oct, Nov, Dec
    return { ...item, month: label };
  });

  // Find min/max values for a smoother axis scale
  const allValues = enrichedData.flatMap((d) => [d.spending, d.forecast || 0]);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const padding = (maxValue - minValue) * 0.2 || 100; // prevent flat line look

  return (
    <Card className="h-full" data-testid="card-budget-forecast">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">
          Budget Forecast
        </CardTitle>
        <TrendingUp className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={enrichedData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />

              <XAxis
                dataKey="month"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickMargin={6}
              />

              <YAxis
                domain={[Math.max(0, minValue - padding), maxValue + padding]}
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(v) => `$${v.toFixed(0)}`}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: number) => [
                  `$${value.toFixed(2)}`,
                  "Amount",
                ]}
              />

              <Line
                type="monotone"
                dataKey="spending"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))" }}
              />

              <Line
                type="monotone"
                dataKey="forecast"
                stroke="hsl(var(--chart-3))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: "hsl(var(--chart-3))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          Based on your spending patterns, next month's estimate:{" "}
          <span className="text-foreground font-semibold">
            $
            {(
              enrichedData[enrichedData.length - 1]?.forecast ||
              enrichedData[enrichedData.length - 1]?.spending ||
              0
            ).toFixed(0)}
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
