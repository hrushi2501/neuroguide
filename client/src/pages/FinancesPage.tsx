// src/pages/FinancesPage.tsx
import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { Profile, Transaction } from "@shared/schema";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { TrendingUp, DollarSign } from "lucide-react";

// ---------------------------
// Inline small components
// ---------------------------

interface FinanceSummaryCardProps {
  balance: number;
  income: number;
  expenses: number;
  trend: "up" | "down";
  chartData: { day: string; income: number; expenses: number }[];
}

function FinanceSummaryCard({
  balance,
  income,
  expenses,
  trend,
  chartData,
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
        <div>
          <p className="text-sm text-muted-foreground">Current Balance</p>
          <p className="text-3xl font-bold" data-testid="text-balance">
            ${balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Income</p>
            <p
              className="text-lg font-semibold text-chart-2"
              data-testid="text-income"
            >
              +${income.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expenses</p>
            <p
              className="text-lg font-semibold text-chart-3"
              data-testid="text-expenses"
            >
              -$
              {expenses.toLocaleString(undefined, { maximumFractionDigits: 2 })}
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
              <span className="h-4 w-4 text-chart-3">↓</span>
              <span className="text-chart-3">Watch your spending</span>
            </>
          )}
        </div>

        {/* Income / Expenses bar chart (last 5 days) */}
        {chartData && chartData.length > 0 && (
          <div className="h-[220px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <ReTooltip />
                <Legend />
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
        )}
      </CardContent>
    </Card>
  );
}

interface BudgetForecastProps {
  data: { month: string; spending: number; forecast: number; date?: Date }[];
}

function BudgetForecast({ data }: BudgetForecastProps) {
  const maxValue = Math.max(
    ...data.map((d) => Math.max(d.spending || 0, d.forecast || 0)),
    0,
  );
  const yMax = Math.ceil(maxValue * 1.15 || 100);

  const formattedData = data.map((d) => ({
    ...d,
    dateLabel: (d.date ? d.date : new Date()).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }));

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
            <LineChart
              data={formattedData}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="dateLabel"
                angle={-20}
                textAnchor="end"
                height={50}
                tickMargin={10}
              />
              <YAxis allowDecimals={false} domain={[0, yMax]} />
              <ReTooltip
                formatter={(value: number, name: string) => [
                  `$${value.toFixed(2)}`,
                  name === "spending" ? "Spending" : "Forecast",
                ]}
              />
              <Legend verticalAlign="top" height={36} />
              <Line
                type="monotone"
                dataKey="spending"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Spending"
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="hsl(var(--chart-3))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3 }}
                name="Forecast"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          Based on your recent spending trends.
        </p>
      </CardContent>
    </Card>
  );
}

// ---------------------------
// FinancesPage (main)
// ---------------------------

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
  txId?: string | null;
}

export default function FinancesPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [showAddForm, setShowAddForm] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);

  const [newTransaction, setNewTransaction] = useState({
    merchant: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
    type: "expense" as "income" | "expense",
  });

  // Load stored transactions/profile and seed deterministic bills
  useEffect(() => {
    const tx = localStorageManager.getTransactions();
    const profileData = localStorageManager.getProfile();
    setTransactions(tx);
    setProfile(profileData);

    const today = new Date();
    const billsSeed: Bill[] = [
      {
        id: "bill-electricity",
        name: "Electricity",
        amount: 80,
        dueDate: new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 5,
        ).toISOString(),
        paid: false,
        txId: null,
      },
      {
        id: "bill-internet",
        name: "Internet",
        amount: 55,
        dueDate: new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 10,
        ).toISOString(),
        paid: false,
        txId: null,
      },
      {
        id: "bill-water",
        name: "Water",
        amount: 40,
        dueDate: new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 15,
        ).toISOString(),
        paid: false,
        txId: null,
      },
    ];

    setBills(billsSeed);
    setIsLoading(false);
  }, []);

  // Add transaction (persist then reload from storage)
  const handleAddTransaction = () => {
    if (!newTransaction.merchant || !newTransaction.amount) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const amt = parseFloat(newTransaction.amount);
    const signed =
      newTransaction.type === "expense" ? -Math.abs(amt) : Math.abs(amt);

    localStorageManager.addTransaction({
      userId: user?.id || "demo",
      merchant: newTransaction.merchant,
      amount: signed.toString(),
      category: newTransaction.category,
      date: new Date(newTransaction.date),
      currency: "USD",
    });

    // refresh from localStorage (single source of truth)
    setTransactions(localStorageManager.getTransactions());

    setNewTransaction({
      merchant: "",
      amount: "",
      category: "Food",
      date: new Date().toISOString().split("T")[0],
      type: "expense",
    });
    setShowAddForm(false);
    toast({ title: "Transaction added successfully" });
  };

  // Mark bill paid / undo — maintain txId linking and keep totals in sync
  const handleBillUpdate = (id: string, updates: Partial<Bill>) => {
    const bill = bills.find((b) => b.id === id);
    if (!bill) return;

    const newPaid =
      typeof updates.paid === "boolean" ? updates.paid : bill.paid;

    // Mark as paid
    if (newPaid && !bill.paid) {
      // create an expense tx and store its id on bill
      const created = localStorageManager.addTransaction({
        userId: user?.id || "demo",
        merchant: bill.name,
        amount: (-Math.abs(bill.amount)).toString(),
        category: "Bills",
        date: new Date(),
        currency: "USD",
        note: `Bill payment: ${bill.id}`, // ✅ safe way to store reference
      });

      setBills((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, paid: true, txId: created.id } : b,
        ),
      );
      setTransactions(localStorageManager.getTransactions());
      toast({ title: `${bill.name} marked as paid` });
      return;
    }

    // Undo payment (paid -> unpaid)
    if (!newPaid && bill.paid) {
      if (bill.txId) {
        // remove the transaction with txId
        const all = localStorageManager.getTransactions();
        const filtered = all.filter((t) => t.id !== bill.txId);
        localStorageManager.setTransactions(filtered);
        setTransactions(filtered);
      } else {
        // fallback: best-effort remove matching merchant & amount
        const all = localStorageManager.getTransactions();
        const match = all.find(
          (t) =>
            t.merchant === bill.name &&
            Math.abs(parseFloat(t.amount) + bill.amount) < 0.0001,
        );
        if (match) {
          localStorageManager.setTransactions(
            all.filter((t) => t.id !== match.id),
          );
          setTransactions(localStorageManager.getTransactions());
        }
      }

      setBills((prev) =>
        prev.map((b) => (b.id === id ? { ...b, paid: false, txId: null } : b)),
      );
      toast({ title: `${bill.name} marked as unpaid` });
      return;
    }

    // Other updates (name/amount/dueDate)
    setBills((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b)),
    );
  };

  const [showAddBillForm, setShowAddBillForm] = useState(false);
  const [newBill, setNewBill] = useState({
    name: "",
    amount: "",
    dueDate: new Date().toISOString().split("T")[0],
  });

  const handleAddBill = () => {
    if (!newBill.name || !newBill.amount || !newBill.dueDate) {
      toast({
        title: "Error",
        description: "Please fill in all bill fields",
        variant: "destructive",
      });
      return;
    }

    const nb: Bill = {
      id: crypto.randomUUID(),
      name: newBill.name,
      amount: parseFloat(newBill.amount),
      dueDate: newBill.dueDate,
      paid: false,
      txId: null,
    };

    setBills((prev) => [...prev, nb]);
    setShowAddBillForm(false);
    setNewBill({
      name: "",
      amount: "",
      dueDate: new Date().toISOString().split("T")[0],
    });
    toast({ title: "Bill added successfully" });
  };

  // --------------------
  // Math: totals and balance
  // --------------------
  const totalIncome = transactions
    .filter((t) => parseFloat(t.amount) > 0)
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .reduce((s, t) => s + Math.abs(parseFloat(t.amount)), 0);

  // monthlyIncome: prefer profile baseline if user hasn't credit transactions
  const baselineMonthlyIncome =
    parseFloat(profile?.baselineIncome || "0") || 3000;
  const monthlyIncome = totalIncome > 0 ? totalIncome : baselineMonthlyIncome;

  // Balance = income - expenses (consistent with Home)
  const balance = totalIncome - totalExpenses;

  // Forecast data (deterministic based on totals)
  const forecastData = useMemo(() => {
    const now = new Date();
    const perPoint =
      (totalExpenses || 0) / Math.max(1, transactions.length || 1);
    return Array.from({ length: 5 }).map((_, i) => {
      const date = new Date(now);
      date.setDate(now.getDate() + i * 7);
      return {
        month: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        spending: perPoint,
        forecast: perPoint * 1.05,
      };
    });
  }, [totalExpenses, transactions.length]);

  // Summary chart data (aggregate last 5 days into daily income/expenses)
  const summaryChartData = useMemo(() => {
    // build last 5 days labels
    const days: {
      key: string;
      date: Date;
      income: number;
      expenses: number;
    }[] = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      days.push({ key, date: d, income: 0, expenses: 0 });
    }

    // Aggregate transactions into those days
    transactions.forEach((tx) => {
      const txDate = new Date(tx.date);
      const label = txDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const entry = days.find((d) => d.key === label);
      if (entry) {
        const amt = parseFloat(tx.amount);
        if (amt > 0) entry.income += amt;
        else entry.expenses += Math.abs(amt);
      }
    });

    // map to format expected by FinanceSummaryCard
    return days.map((d) => ({
      day: d.key,
      income: Number(d.income.toFixed(2)),
      expenses: Number(d.expenses.toFixed(2)),
    }));
  }, [transactions]);

  // Suggested bills sorted by due date asc, same-date -> larger amount first
  const suggestedBills = useMemo(() => {
    return bills
      .filter((b) => !b.paid)
      .sort((a, b) => {
        const da = new Date(a.dueDate).getTime();
        const db = new Date(b.dueDate).getTime();
        if (da === db) return b.amount - a.amount;
        return da - db;
      });
  }, [bills]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finances</h1>
          <p className="text-muted-foreground">
            Manage your budget, track transactions, and view summaries
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          data-testid="button-toggle-add-transaction"
          size="lg"
          className="px-6 py-5 text-base"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Add Transaction Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Transaction</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label>Type</Label>
                <select
                  value={newTransaction.type}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      type: e.target.value as "income" | "expense",
                    })
                  }
                  className="w-full rounded-md border p-2 bg-background"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div>
                <Label>Merchant</Label>
                <Input
                  value={newTransaction.merchant}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      merchant: e.target.value,
                    })
                  }
                  placeholder="e.g., Starbucks"
                />
              </div>

              <div>
                <Label>Amount</Label>
                <Input
                  type="number"
                  value={newTransaction.amount}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      amount: e.target.value,
                    })
                  }
                  placeholder="0.00"
                />
              </div>

              <div>
                <Label>Category</Label>
                <Input
                  value={newTransaction.category}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      category: e.target.value,
                    })
                  }
                  placeholder="Category"
                />
              </div>

              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      date: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={handleAddTransaction}>Add Transaction</Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary, Forecast, Transactions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <FinanceSummaryCard
          balance={balance}
          income={monthlyIncome}
          expenses={totalExpenses}
          trend={balance >= 0 ? "up" : "down"}
          chartData={summaryChartData}
        />

        <BudgetForecast data={forecastData} />

        <Card className="max-h-[450px] overflow-y-auto">
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {/* TransactionList component originally used — keep existing markup if you have a component;
                fallback to a simple list here so file is self-contained */}
            {transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No transactions yet
              </p>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex justify-between items-center p-3 rounded-lg bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{tx.merchant}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.category}
                      </p>
                    </div>
                    <p
                      className={`font-semibold ${parseFloat(tx.amount) > 0 ? "text-chart-2" : "text-chart-3"}`}
                    >
                      {parseFloat(tx.amount) > 0 ? "+" : "-"}$
                      {Math.abs(parseFloat(tx.amount)).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bills */}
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
                    ? // use muted coloring for paid bills (avoids bright white in dark mode)
                      "bg-muted/60 text-muted-foreground"
                    : "bg-card hover:bg-accent transition-colors"
                }`}
              >
                <div>
                  <p className="font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {new Date(bill.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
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
            <Button className="w-full" onClick={handleAddBill}>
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
    </div>
  );
}
