import { FinanceSummaryCard } from "../FinanceSummaryCard";

export default function FinanceSummaryCardExample() {
  return (
    <div className="p-6">
      <FinanceSummaryCard 
        balance={5420} 
        income={3500} 
        expenses={2080} 
        trend="up" 
      />
    </div>
  );
}
