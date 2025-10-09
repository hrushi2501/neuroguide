import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, TrendingUp, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import { useCalmMode } from "@/contexts/CalmModeContext";
import type { Profile, Transaction } from "@shared/schema";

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
  const { isCalmMode } = useCalmMode();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddBillForm, setShowAddBillForm] = useState(false);
  const [loadingTx, setLoadingTx] = useState(false);

  const [newTransaction, setNewTransaction] = useState({
    merchant: "",
    amount: "",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
    type: "expense" as "income" | "expense",
  });

  const [newBill, setNewBill] = useState({
    name: "",
    amount: "",
    dueDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    const tx = localStorageManager.getTransactions();
    setTransactions(tx);
    setBills([
      {
        id: "bill-electricity",
        name: "Electricity",
        amount: 80,
        dueDate: new Date().toISOString(),
        paid: false,
      },
      {
        id: "bill-internet",
        name: "Internet",
        amount: 55,
        dueDate: new Date().toISOString(),
        paid: false,
      },
    ]);
  }, []);

  const handleAddTransaction = async () => {
    if (!newTransaction.merchant || !newTransaction.amount) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const selectedDate = new Date(newTransaction.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate > today) {
      toast({
        title: "Invalid Date",
        description: "You cannot add a transaction for a future date.",
        variant: "destructive",
      });
      return;
    }

    const amt = parseFloat(newTransaction.amount);
    if (Number.isNaN(amt)) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid number for amount.",
        variant: "destructive",
      });
      return;
    }

    if (newTransaction.type === "income" && amt < 0) {
      toast({
        title: "Error",
        description: "Income cannot be negative.",
        variant: "destructive",
      });
      return;
    }
    if (newTransaction.type === "expense" && amt > 0) {
      toast({
        title: "Error",
        description: "Expense cannot be positive.",
        variant: "destructive",
      });
      return;
    }

    setLoadingTx(true);

    const signed =
      newTransaction.type === "expense" ? -Math.abs(amt) : Math.abs(amt);

    const created = localStorageManager.addTransaction({
      userId: user?.id || "demo",
      merchant: newTransaction.merchant,
      amount: signed.toString(),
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
    setLoadingTx(false);
    toast({ title: "Transaction added successfully" });
  };

  const handleAddBill = () => {
    if (!newBill.name || !newBill.amount || !newBill.dueDate) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    const dueDate = new Date(newBill.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dueDate < today) {
      toast({
        title: "Invalid Date",
        description: "Bill due date cannot be in the past.",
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

  const handleBillUpdate = (id: string, updates: Partial<Bill>) => {
    const bill = bills.find((b) => b.id === id);
    if (!bill) return;

    const newPaid = updates.paid ?? bill.paid;

    if (newPaid && !bill.paid) {
      const created = localStorageManager.addTransaction({
        userId: user?.id || "demo",
        merchant: bill.name,
        amount: (-bill.amount).toString(),
        category: "Bills",
        date: new Date(),
        currency: "USD",
      });
      setBills((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, paid: true, txId: created.id } : b,
        ),
      );
      setTransactions(localStorageManager.getTransactions());
    } else if (!newPaid && bill.paid && bill.txId) {
      const all = localStorageManager.getTransactions();
      const filtered = all.filter(
        (t) => !(t.id === bill.txId && t.userId === (user?.id || "demo")),
      );
      localStorageManager.setTransactions(filtered);
      setTransactions(filtered);
      setBills((prev) =>
        prev.map((b) => (b.id === id ? { ...b, paid: false, txId: null } : b)),
      );
    }
  };

  const totalIncome = transactions
    .filter((t) => parseFloat(t.amount) > 0)
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => parseFloat(t.amount) < 0)
    .reduce((s, t) => s + Math.abs(parseFloat(t.amount)), 0);

  const balance = totalIncome - totalExpenses;
  const trend = balance >= 0 ? "up" : "down";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finances</h1>
          <p className="text-muted-foreground">
            {isCalmMode
              ? "Track your transactions and bills"
              : "Manage your budget, track transactions, and view summaries"}
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          size="lg"
          className="px-6 py-5 text-base"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Transaction
        </Button>
      </div>

      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add Transaction</CardTitle>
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
                  placeholder="e.g. Starbucks"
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
                  max={new Date().toISOString().split("T")[0]}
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
              <Button onClick={handleAddTransaction} disabled={loadingTx}>
                {loadingTx ? "Adding..." : "Add Transaction"}
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Finance Summary - Simplified in Calm Mode */}
        <Card className="h-full" data-testid="card-finance-summary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">
              Finance Summary
            </CardTitle>
            {!isCalmMode && (
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            )}
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Balance</p>
              <p className="text-3xl font-bold">${balance.toFixed(2)}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Income</p>
                <p className="text-lg font-semibold text-green-600">
                  +${totalIncome.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Expenses</p>
                <p className="text-lg font-semibold text-red-600">
                  -${totalExpenses.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              {trend === "up" ? (
                <>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-green-600">Spending under control</span>
                </>
              ) : (
                <>
                  <span className="text-red-600">↓</span>
                  <span className="text-red-600">Watch your spending</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Budget Forecast - Text only in Calm Mode */}
        <Card className="h-full" data-testid="card-budget-forecast">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">
              Budget Forecast
            </CardTitle>
            {!isCalmMode && (
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            )}
          </CardHeader>

          <CardContent>
            <div
              className={
                isCalmMode ? "py-8" : "h-64 flex items-center justify-center"
              }
            >
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Estimated next month
                </p>
                <p className="text-4xl font-bold text-primary mb-2">
                  ${(totalExpenses * 1.1).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Based on current spending (10% buffer)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <Card className="max-h-[450px] overflow-y-auto">
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No transactions yet.
              </p>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className={`
                        flex justify-between items-center p-3 rounded-lg 
                        ${isCalmMode ? "bg-muted/30" : "bg-muted/50"}
                      `}
                  >
                    <div>
                      <p className="font-medium">{tx.merchant}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.category}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(tx.date).toLocaleDateString()}
                      </p>
                    </div>
                    <p
                      className={`font-semibold ${
                        parseFloat(tx.amount) > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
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

      {/* Bills Section - Single card in Calm Mode */}
      <div
        className={`grid gap-6 ${isCalmMode ? "md:grid-cols-1" : "md:grid-cols-2"}`}
      >
        <Card className="flex flex-col h-[28rem]">
          <CardHeader>
            <CardTitle>Pending Bills</CardTitle>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto space-y-2">
            {bills.map((bill) => (
              <div
                key={bill.id}
                className={`flex justify-between items-center p-2 rounded-md ${
                  bill.paid ? "bg-muted/60" : "bg-card hover:bg-accent"
                }`}
              >
                <div>
                  <p className="font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Due {new Date(bill.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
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
              onClick={() => setShowAddBillForm((p) => !p)}
            >
              {showAddBillForm ? "Cancel" : "+ Add Bill"}
            </Button>

            {showAddBillForm && (
              <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-2">
                <div>
                  <Label htmlFor="billName">Bill Name</Label>
                  <Input
                    id="billName"
                    placeholder="e.g. Rent, Internet"
                    value={newBill.name}
                    onChange={(e) =>
                      setNewBill((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="billAmount">Amount</Label>
                  <Input
                    id="billAmount"
                    type="number"
                    placeholder="e.g. 150"
                    value={newBill.amount}
                    onChange={(e) =>
                      setNewBill((p) => ({ ...p, amount: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="billDueDate">Due Date</Label>
                  <Input
                    id="billDueDate"
                    type="date"
                    value={newBill.dueDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) =>
                      setNewBill((p) => ({ ...p, dueDate: e.target.value }))
                    }
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button className="w-full" onClick={handleAddBill}>
                    Save Bill
                  </Button>
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => setShowAddBillForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Suggested Payments - HIDDEN in Calm Mode */}
        {!isCalmMode && (
          <Card className="flex flex-col h-[28rem]">
            <CardHeader>
              <CardTitle>Suggested Payments</CardTitle>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto space-y-2">
              {bills.filter((b) => !b.paid).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  All bills paid 🎉
                </p>
              ) : (
                bills
                  .filter((b) => !b.paid)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="flex justify-between items-center p-2 rounded-md bg-card hover:bg-accent transition-colors"
                    >
                      <div>
                        <p className="font-medium">{b.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Due {new Date(b.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="font-semibold">${b.amount.toFixed(2)}</p>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
