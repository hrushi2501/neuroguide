import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BudgetForecast } from "@/components/BudgetForecast";
import { TransactionList } from "@/components/TransactionList";
import { FinanceSummaryCard } from "@/components/FinanceSummaryCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { Profile, Transaction } from "@shared/schema";

export default function FinancesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newTransaction, setNewTransaction] = useState({
    merchant: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
    type: "expense" as "income" | "expense",
  });

  useEffect(() => {
    const transactionData = localStorageManager.getTransactions();
    const profileData = localStorageManager.getProfile();
    setTransactions(transactionData);
    setProfile(profileData);
    setIsLoading(false);
  }, []);

  const handleAddTransaction = () => {
    if (!newTransaction.merchant || !newTransaction.amount) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(newTransaction.amount);
    const signedAmount =
      newTransaction.type === "expense"
        ? amount > 0
          ? -amount
          : amount
        : Math.abs(amount);

    localStorageManager.addTransaction({
      userId: user?.id || "demo",
      merchant: newTransaction.merchant,
      amount: signedAmount.toString(),
      category: newTransaction.category,
      date: new Date(newTransaction.date),
      currency: "USD",
    });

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

  const totalIncome = transactions
    .filter((t) => parseFloat(t.amount) > 0)
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  // Use either the baseline income (if set) or calculated total income
  const monthlyIncome = parseFloat(
    profile?.baselineIncome || totalIncome.toString() || "0",
  );

  // Keep the same variable name — no redeclaration
  const balance = monthlyIncome - totalExpenses;

  // Prepare forecast data
  const forecastData = transactions.slice(0, 5).map((t, i) => ({
    month: new Date(t.date).toLocaleDateString("en-US", { month: "short" }),
    spending: parseFloat(t.amount),
    forecast: parseFloat(t.amount) * 1.1,
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finances</h1>
          <p className="text-muted-foreground">
            Manage your budget, track transactions, and view financial summaries
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          data-testid="button-toggle-add-transaction"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Transaction</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={newTransaction.type}
                  onValueChange={(value: "income" | "expense") =>
                    setNewTransaction({ ...newTransaction, type: value })
                  }
                >
                  <SelectTrigger
                    id="type"
                    data-testid="select-transaction-type"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="merchant">Merchant</Label>
                <Input
                  id="merchant"
                  value={newTransaction.merchant}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      merchant: e.target.value,
                    })
                  }
                  placeholder="e.g., Starbucks"
                  data-testid="input-transaction-merchant"
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={newTransaction.amount}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      amount: e.target.value,
                    })
                  }
                  placeholder="0.00"
                  data-testid="input-transaction-amount"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newTransaction.category}
                  onValueChange={(value) =>
                    setNewTransaction({ ...newTransaction, category: value })
                  }
                >
                  <SelectTrigger
                    id="category"
                    data-testid="select-transaction-category"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Food">Food</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Entertainment">Entertainment</SelectItem>
                    <SelectItem value="Bills">Bills</SelectItem>
                    <SelectItem value="Shopping">Shopping</SelectItem>
                    <SelectItem value="Income">Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) =>
                    setNewTransaction({
                      ...newTransaction,
                      date: e.target.value,
                    })
                  }
                  data-testid="input-transaction-date"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleAddTransaction}
                data-testid="button-submit-transaction"
              >
                Add Transaction
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAddForm(false)}
                data-testid="button-cancel-transaction"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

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
        <TransactionList transactions={transactions as any} />
      </div>
    </div>
  );
}
