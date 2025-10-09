import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
}

export function SuggestedBills({ bills }: { bills: Bill[] }) {
  const upcoming = bills
    .filter((b) => !b.paid)
    .sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      if (dateA === dateB) return b.amount - a.amount;
      return dateA - dateB;
    });

  return (
    <Card className="h-full" data-testid="card-suggested-bills">
      <CardHeader>
        <CardTitle>Suggested Payments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {upcoming.length === 0 && (
          <p className="text-muted-foreground text-sm">No upcoming bills 🎉</p>
        )}
        {upcoming.slice(0, 5).map((bill) => (
          <div
            key={bill.id}
            className="flex justify-between items-center p-2 rounded-md bg-card hover:bg-accent"
          >
            <div>
              <p className="font-medium">{bill.name}</p>
              <p className="text-xs text-muted-foreground">
                Due {new Date(bill.dueDate).toLocaleDateString()}
              </p>
            </div>
            <p className="text-sm font-semibold">${bill.amount.toFixed(2)}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
