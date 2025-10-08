import { SpendingHeatmap } from "../SpendingHeatmap";

export default function SpendingHeatmapExample() {
  const generateDays = () => {
    const days = [];
    for (let i = 1; i <= 31; i++) {
      const amount = Math.random() * 150;
      days.push({
        date: i,
        amount,
        isOverBudget: amount > 100
      });
    }
    return days;
  };

  return (
    <div className="p-6">
      <SpendingHeatmap 
        month="October 2025" 
        days={generateDays()}
        dailyBudget={70}
      />
    </div>
  );
}
