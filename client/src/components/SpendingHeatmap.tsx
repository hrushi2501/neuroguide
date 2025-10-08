import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

interface DayData {
  date: number;
  amount: number;
  isOverBudget: boolean;
}

interface SpendingHeatmapProps {
  month: string;
  days: DayData[];
  dailyBudget: number;
}

export function SpendingHeatmap({ month, days, dailyBudget }: SpendingHeatmapProps) {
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
    <Card className="h-full" data-testid="card-spending-heatmap">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">Spending Heatmap - {month}</CardTitle>
        <Calendar className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1 text-xs text-muted-foreground text-center mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>
          
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-1">
              {week.map((day) => (
                <div
                  key={day.date}
                  className={`aspect-square rounded flex items-center justify-center text-xs font-medium ${getColorClass(day.amount, day.isOverBudget)} hover-elevate cursor-pointer`}
                  title={`Day ${day.date}: $${day.amount.toFixed(0)} ${day.isOverBudget ? '(Over budget)' : ''}`}
                  data-testid={`heatmap-day-${day.date}`}
                >
                  {day.date}
                </div>
              ))}
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-chart-2/60" />
            <span>Under budget</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-chart-3/40" />
            <span>Close</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-chart-3/70" />
            <span>Over budget</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
