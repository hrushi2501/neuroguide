import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FinanceSummaryCard } from "@/components/FinanceSummaryCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { TrendingUp, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";

// --------------------------------------------
// Types
// --------------------------------------------
interface Transaction {
  id: string;
  date: string;
  amount: string;
  category: string;
  merchant: string;
}

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
}

// --------------------------------------------
// Helper: generate mock data
// --------------------------------------------
function generateMockTransactions(): Transaction[] {
  const categories = ["Groceries", "Bills", "Leisure", "Transport", "Health"];
  return Array.from({ length: 10 }).map((_, i) => ({
    id: crypto.randomUUID(),
    date: new Date(Date.now() - i * 86400000).toISOString(),
    amount: (Math.random() * 100 + 20).toFixed(2),
    category: categories[i % categories.length],
    merchant: ["Amazon", "Netflix", "Uber", "Target"][i % 4],
  }));
}

function generateMockBills(): Bill[] {
  const today = new Date();
  return [
    {
      id: crypto.randomUUID(),
      name: "Electricity",
      amount: 80,
      dueDate: new Date(today.setDate(today.getDate() + 5)).toISOString(),
      paid: false,
    },
    {
      id: crypto.randomUUID(),
      name: "Internet",
      amount: 55,
      dueDate: new Date(today.setDate(today.getDate() + 7)).toISOString(),
      paid: false,
    },
    {
      id: crypto.randomUUID(),
      name: "Water",
      amount: 40,
      dueDate: new Date(today.setDate(today.getDate() + 10)).toISOString(),
      paid: false,
    },
  ];
}

// --------------------------------------------
// Main Page
// --------------------------------------------
export default function FinancesPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [showAddTx, setShowAddTx] = useState(false);
  const [newTx, setNewTx] = useState({
    merchant: "",
    amount: "",
    category: "",
  });

  useEffect(() => {
    setTransactions(generateMockTransactions());
    setBills(generateMockBills());
  }, []);

  const income = 3000;
  const expenses = transactions.reduce(
    (sum, t) => sum + parseFloat(t.amount),
    0,
  );
  const balance = income - expenses;
  const trend = balance > 1500 ? "up" : "down";

  const handleAddTransaction = () => {
    if (!newTx.amount || !newTx.merchant) return;
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      amount: newTx.amount,
      category: newTx.category || "General",
      merchant: newTx.merchant,
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    setNewTx({ merchant: "", amount: "", category: "" });
    setShowAddTx(false);
    toast({ title: "Transaction Added!" });
  };

  const handleBillUpdate = (id: string, updates: Partial<Bill>) => {
    setBills((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    );
    if (updates.paid) {
      // Add bill as expense
      const paidBill = bills.find((b) => b.id === id);
      if (paidBill) {
        const newTransaction: Transaction = {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          amount: paidBill.amount.toString(),
          category: "Bills",
          merchant: paidBill.name,
        };
        setTransactions((prev) => [newTransaction, ...prev]);
      }
    }
  };

  const handleAddBill = (bill: Bill) => {
    setBills((prev) => [...prev, bill]);
    toast({ title: "Bill Added!" });
  };

  // Data for charts
  const barData = transactions.slice(0, 7).map((t) => ({
    date: new Date(t.date).toLocaleDateString(),
    income,
    expenses: parseFloat(t.amount),
  }));

  const forecastData = transactions.slice(0, 6).map((t, i) => ({
    date: new Date(Date.now() + i * 86400000 * 5).toLocaleDateString(),
    spending: Math.abs(parseFloat(t.amount)),
    forecast: Math.abs(parseFloat(t.amount)) * 1.15,
  }));

  const suggestedBills = bills
    .filter((b) => !b.paid)
    .sort((a, b) => {
      const da = new Date(a.dueDate).getTime();
      const db = new Date(b.dueDate).getTime();
      return da === db ? b.amount - a.amount : da - db;
    });

  return (
    <div className="p-6 space-y-6">
      {/* Summary */}
      <FinanceSummaryCard
        balance={balance}
        income={income}
        expenses={expenses}
        trend={trend as "up" | "down"}
      />

      {/* Income/Expense Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Income vs Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Bar
                  dataKey="income"
                  fill="hsl(var(--chart-2))"
                  name="Income"
                />
                <Bar
                  dataKey="expenses"
                  fill="hsl(var(--chart-3))"
                  name="Expenses"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Forecast */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <CardTitle className="text-base font-semibold">
            Budget Forecast
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  dataKey="date"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="spending"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  stroke="hsl(var(--chart-3))"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bills Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Pending Bills */}
        <Card className="flex flex-col h-[28rem]">
          <CardHeader>
            <CardTitle>Pending Bills</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-2">
            {bills.map((bill) => (
              <div
                key={bill.id}
                className={`flex justify-between items-center p-2 rounded-md ${
                  bill.paid
                    ? "bg-muted text-muted-foreground"
                    : "bg-card hover:bg-accent transition-colors"
                }`}
              >
                <div>
                  <p className="font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {new Date(bill.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p>${bill.amount.toFixed(2)}</p>
                  <Button
                    size="sm"
                    variant={bill.paid ? "secondary" : "default"}
                    onClick={() =>
                      handleBillUpdate(bill.id, { paid: !bill.paid })
                    }
                  >
                    {bill.paid ? "Undo" : "Mark Paid"}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
          <div className="border-t border-border p-3">
            <Button
              className="w-full"
              onClick={() =>
                handleAddBill({
                  id: crypto.randomUUID(),
                  name: "New Bill",
                  amount: 45,
                  dueDate: new Date().toISOString(),
                  paid: false,
                })
              }
            >
              + Add Bill
            </Button>
          </div>
        </Card>

        {/* Suggested Bills */}
        <Card className="flex flex-col h-[28rem]">
          <CardHeader>
            <CardTitle>Suggested Payments</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-2">
            {suggestedBills.map((bill) => (
              <div
                key={bill.id}
                className="flex justify-between items-center p-2 rounded-md bg-card hover:bg-accent transition-colors"
              >
                <div>
                  <p className="font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {new Date(bill.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  ${bill.amount.toFixed(2)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Floating Add Transaction Modal */}
      {showAddTx && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-card p-6 rounded-xl w-[22rem] space-y-3">
            <h3 className="text-lg font-semibold mb-3">Add Transaction</h3>
            <div className="space-y-2">
              <Label>Merchant</Label>
              <Input
                value={newTx.merchant}
                onChange={(e) =>
                  setNewTx({ ...newTx, merchant: e.target.value })
                }
              />
              <Label>Amount</Label>
              <Input
                type="number"
                value={newTx.amount}
                onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
              />
              <Label>Category</Label>
              <Input
                value={newTx.category}
                onChange={(e) =>
                  setNewTx({ ...newTx, category: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowAddTx(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTransaction}>Add</Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Transaction Button */}
      <div className="flex justify-center mt-6">
        <Button
          size="lg"
          className="px-8 py-6 text-base"
          onClick={() => setShowAddTx(true)}
        >
          + Add Transaction
        </Button>
      </div>
    </div>
  );
}
