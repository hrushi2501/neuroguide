import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { format } from "date-fns";

interface Transaction {
  id: string;
  date: Date;
  merchant: string;
  amount: string | number;
  category: string;
  note?: string;
}

interface TransactionListProps {
  transactions: Transaction[];
  onAddTransaction?: () => void;
}

export function TransactionList({ transactions, onAddTransaction }: TransactionListProps) {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Food": "bg-chart-2/20 text-chart-2 border-chart-2/30",
      "Transport": "bg-chart-1/20 text-chart-1 border-chart-1/30",
      "Entertainment": "bg-chart-4/20 text-chart-4 border-chart-4/30",
      "Bills": "bg-chart-3/20 text-chart-3 border-chart-3/30",
      "Shopping": "bg-chart-5/20 text-chart-5 border-chart-5/30",
    };
    return colors[category] || "bg-muted";
  };

  return (
    <Card className="h-full" data-testid="card-transactions">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-base font-semibold">Recent Transactions</CardTitle>
        <Button size="sm" onClick={onAddTransaction} data-testid="button-add-transaction">
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div 
              key={transaction.id}
              className="flex items-start justify-between p-3 rounded-lg border hover-elevate"
              data-testid={`transaction-${transaction.id}`}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{transaction.merchant}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-muted-foreground">
                    {format(transaction.date, "MMM d, yyyy")}
                  </p>
                  <Badge variant="outline" className={`text-xs ${getCategoryColor(transaction.category)}`}>
                    {transaction.category}
                  </Badge>
                </div>
                {transaction.note && (
                  <p className="text-xs text-muted-foreground mt-1">{transaction.note}</p>
                )}
              </div>
              <div className="text-right ml-4">
                {(() => {
                  const amount = typeof transaction.amount === 'string' ? parseFloat(transaction.amount) : transaction.amount;
                  const absAmount = Math.abs(amount);
                  const isExpense = amount < 0;
                  return (
                    <p className={`font-semibold ${isExpense ? 'text-chart-3' : 'text-green-600'}`}>
                      {isExpense ? '-' : '+'}${absAmount.toFixed(2)}
                    </p>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
