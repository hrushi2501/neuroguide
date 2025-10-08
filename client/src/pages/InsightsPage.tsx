import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { SpendingHeatmap } from "@/components/SpendingHeatmap";

export default function InsightsPage() {
  const { user } = useAuth();
  
  const { data: transactions = [] } = useQuery<any[]>({
    queryKey: ["/api/transactions", user?.id],
    enabled: !!user?.id,
  });

  const { data: profile } = useQuery<any>({
    queryKey: ["/api/profile", user?.id],
    enabled: !!user?.id,
  });

  // Calculate category spending for pie chart
  const categoryData = transactions.reduce((acc, t) => {
    const category = t.category || "Other";
    const existing = acc.find((item: any) => item.name === category);
    if (existing) {
      existing.value += parseFloat(t.amount);
    } else {
      acc.push({ name: category, value: parseFloat(t.amount) });
    }
    return acc;
  }, [] as Array<{ name: string; value: number }>);

  // Top 5 purchases
  const top5Purchases = [...transactions]
    .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
    .slice(0, 5);

  // Calculate daily budget
  const monthlyIncome = (profile?.monthlyIncome as number) || 0;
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
      .filter(t => {
        const txDate = new Date(t.date);
        return txDate.getDate() === dayNum && 
               txDate.getMonth() === currentMonth && 
               txDate.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return {
      date: dayNum,
      amount: daySpending,
      isOverBudget: daySpending > dailyBudget,
    };
  });

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Insights</h1>
        <p className="text-muted-foreground">Visual analytics and spending patterns</p>
      </div>

      {/* Pie Chart by Category */}
      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top 5 Purchases */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Biggest Purchases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {top5Purchases.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet</p>
            ) : (
              top5Purchases.map((tx, index) => (
                <div key={tx.id} className="flex justify-between items-center p-3 rounded-md bg-muted">
                  <div>
                    <p className="font-medium">{tx.merchant}</p>
                    <p className="text-xs text-muted-foreground">{tx.category}</p>
                  </div>
                  <p className="font-bold text-lg">${parseFloat(tx.amount).toFixed(2)}</p>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Calendar Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Spending Heatmap</CardTitle>
        </CardHeader>
        <CardContent>
          <SpendingHeatmap 
            month={new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            days={heatmapDays}
            dailyBudget={dailyBudget}
          />
        </CardContent>
      </Card>

      {/* Time Series Forecast Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Forecast (Next Month)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>Based on current spending patterns:</p>
            <p className="text-3xl font-bold mt-4">
              ${(transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0) * 1.1).toFixed(2)}
            </p>
            <p className="text-sm mt-2">Estimated next month (10% buffer)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
