import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
}

export function PendingBills({
  bills,
  onBillUpdate,
  onAddBill,
}: {
  bills: Bill[];
  onBillUpdate: (id: string, updates: Partial<Bill>) => void;
  onAddBill: (bill: Bill) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newBill, setNewBill] = useState({ name: "", amount: "", dueDate: "" });

  return (
    <Card className="h-full flex flex-col" data-testid="card-pending-bills">
      <CardHeader>
        <CardTitle>Pending Bills</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto space-y-2">
        {bills.length === 0 && (
          <p className="text-muted-foreground text-sm">No pending bills 🎉</p>
        )}
        {bills.map((bill) => (
          <div
            key={bill.id}
            className={`flex justify-between items-center p-2 rounded-md ${
              bill.paid
                ? "bg-muted text-muted-foreground"
                : "bg-card hover:bg-accent"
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
                onClick={() => onBillUpdate(bill.id, { paid: !bill.paid })}
              >
                {bill.paid ? "Undo" : "Mark Paid"}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>

      <div className="p-3 border-t border-border">
        {showAdd ? (
          <div className="space-y-2">
            <Input
              placeholder="Bill name"
              value={newBill.name}
              onChange={(e) => setNewBill({ ...newBill, name: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Amount"
              value={newBill.amount}
              onChange={(e) =>
                setNewBill({ ...newBill, amount: e.target.value })
              }
            />
            <Input
              type="date"
              value={newBill.dueDate}
              onChange={(e) =>
                setNewBill({ ...newBill, dueDate: e.target.value })
              }
            />
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  onAddBill({
                    id: crypto.randomUUID(),
                    name: newBill.name,
                    amount: parseFloat(newBill.amount),
                    dueDate: newBill.dueDate,
                    paid: false,
                  });
                  setNewBill({ name: "", amount: "", dueDate: "" });
                  setShowAdd(false);
                }}
              >
                Save
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button className="w-full" onClick={() => setShowAdd(true)}>
            + Add Bill
          </Button>
        )}
      </div>
    </Card>
  );
}
