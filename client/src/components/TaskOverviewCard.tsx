import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare, Circle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface TaskOverviewCardProps {
  tasks: Task[];
  onToggleTask?: (id: string) => void;
}

export function TaskOverviewCard({ tasks: initialTasks, onToggleTask }: TaskOverviewCardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  
  const handleToggle = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    onToggleTask?.(id);
    console.log(`Task ${id} toggled`);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = (completedCount / tasks.length) * 100;

  return (
    <Card className="h-full" data-testid="card-task-overview">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-semibold">Today's Tasks</CardTitle>
        <CheckSquare className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium" data-testid="text-task-progress">{completedCount}/{tasks.length}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => handleToggle(task.id)}
              className="w-full flex items-center gap-3 p-2 rounded-lg hover-elevate active-elevate-2 text-left"
              data-testid={`button-task-${task.id}`}
            >
              {task.completed ? (
                <CheckCircle2 className="h-5 w-5 text-chart-2 flex-shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              )}
              <span className={task.completed ? "line-through text-muted-foreground" : ""}>
                {task.title}
              </span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
