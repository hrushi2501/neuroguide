import { BudgetForecast } from "../BudgetForecast";

export default function BudgetForecastExample() {
  const data = [
    { month: "May", spending: 1800 },
    { month: "Jun", spending: 2100 },
    { month: "Jul", spending: 1950 },
    { month: "Aug", spending: 2200 },
    { month: "Sep", spending: 2080 },
    { month: "Oct", spending: 0, forecast: 2150 },
  ];

  return (
    <div className="p-6">
      <BudgetForecast data={data} />
    </div>
  );
}
