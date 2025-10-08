import { TaskOverviewCard } from "../TaskOverviewCard";

export default function TaskOverviewCardExample() {
  const tasks = [
    { id: "1", title: "Review monthly budget", completed: true },
    { id: "2", title: "Pay electricity bill", completed: false },
    { id: "3", title: "Update savings goal", completed: false },
    { id: "4", title: "Check transaction categories", completed: false },
  ];

  return (
    <div className="p-6">
      <TaskOverviewCard tasks={tasks} />
    </div>
  );
}
