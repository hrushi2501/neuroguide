import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

interface DayData {
  date: string;
  amount: number;
  isOverBudget: boolean;
}

interface SpendingHeatmapProps {
  month: string;
  days: DayData[];
  dailyBudget: number;
}

export function SpendingHeatmap({
  month,
  days,
  dailyBudget,
}: SpendingHeatmapProps) {
  const getColorClass = (amount: number, isOverBudget: boolean) => {
    if (amount === 0) return "bg-muted";
    if (isOverBudget) return "bg-chart-3/70";
    if (amount > dailyBudget * 0.8) return "bg-chart-3/40";
    return "bg-chart-2/60";
  };

  const weeks: DayData[][] = [];
  let week: DayData[] = [];

  days.forEach((day, index) => {
    week.push(day);
    if ((index + 1) % 7 === 0 || index === days.length - 1) {
      weeks.push([...week]);
      week = [];
    }
  });

  return (
    <Card className="max-w-2xl" data-testid="card-spending-heatmap">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold">
          Spending Heatmap - {month}
        </CardTitle>
        <Calendar className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      <CardContent>
        <div className="space-y-1.5">
          <div className="grid grid-cols-7 gap-1 text-[10px] text-muted-foreground text-center mb-1">
            <div>S</div>
            <div>M</div>
            <div>T</div>
            <div>W</div>
            <div>T</div>
            <div>F</div>
            <div>S</div>
          </div>

          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  className={`aspect-square rounded flex items-center justify-center text-[10px] font-medium ${getColorClass(day.amount, day.isOverBudget)} hover-elevate cursor-pointer`}
                  title={`${new Date(day.date).toLocaleDateString()} - $${day.amount.toFixed(2)} ${day.isOverBudget ? "(Over budget)" : ""}`}
                >
                  {new Date(day.date).getDate()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
