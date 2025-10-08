import { TransactionList } from "../TransactionList";

export default function TransactionListExample() {
  const transactions = [
    { id: "1", date: new Date(2025, 9, 7), merchant: "Whole Foods", amount: 87.50, category: "Food", note: "Weekly groceries" },
    { id: "2", date: new Date(2025, 9, 6), merchant: "Uber", amount: 24.30, category: "Transport" },
    { id: "3", date: new Date(2025, 9, 5), merchant: "Netflix", amount: 15.99, category: "Entertainment" },
    { id: "4", date: new Date(2025, 9, 4), merchant: "Electric Company", amount: 120.00, category: "Bills" },
  ];

  return (
    <div className="p-6">
      <TransactionList 
        transactions={transactions}
        onAddTransaction={() => console.log("Add transaction clicked")}
      />
    </div>
  );
}
