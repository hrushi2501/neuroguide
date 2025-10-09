import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Calendar, RefreshCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { Task } from "@shared/schema";

type Weekday = "Sun" | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";

export default function TasksPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [newTask, setNewTask] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDays, setSelectedDays] = useState<Weekday[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const weekdays: Weekday[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  useEffect(() => {
    const taskData = localStorageManager.getTasks();
    const expanded = expandRecurringTasks(taskData);
    setTasks(sortTasksByDate(expanded));
    setIsLoading(false);
  }, []);

  // ✅ Expand recurring tasks into the next 7 days (Date objects only)
  const expandRecurringTasks = (tasks: Task[]): Task[] => {
    const now = new Date();
    const next7 = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(now.getDate() + i);
      return d;
    });

    const expanded: Task[] = [];

    for (const task of tasks) {
      if (task.isRecurring && task.daysOfWeek?.length) {
        for (const day of next7) {
          const dayName = weekdays[day.getDay()];
          if (task.daysOfWeek.includes(dayName)) {
            expanded.push({
              ...task,
              id: `${task.id}-${day.toISOString().split("T")[0]}`,
              dueDate: new Date(day), // ✅ FIXED: Date object, not string
              title: `${task.title} (${dayName})`,
            });
          }
        }
      } else {
        expanded.push(task);
      }
    }

    return expanded;
  };

  const sortTasksByDate = (tasks: Task[]) => {
    return [...tasks].sort((a, b) => {
      const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
      return dateA - dateB;
    });
  };

  const handleCreateTask = () => {
    if (!newTask.trim()) return;

    const newTaskData = {
      userId: user?.id || "demo",
      title: newTask,
      dueDate: newTaskDueDate ? new Date(newTaskDueDate) : undefined, // ✅ Correct Date type
      status: "todo" as const,
      isRecurring: isRecurring || undefined,
      daysOfWeek: isRecurring ? selectedDays : undefined,
    };

    localStorageManager.addTask(newTaskData);
    const updated = localStorageManager.getTasks();
    const expanded = expandRecurringTasks(updated);

    setTasks(sortTasksByDate(expanded));
    setNewTask("");
    setNewTaskDueDate("");
    setSelectedDays([]);
    setIsRecurring(false);

    toast({
      title: isRecurring
        ? "Recurring task created successfully"
        : "Task created successfully",
    });
  };

  const toggleTask = (task: Task) => {
    const updated = localStorageManager.updateTask(task.id.split("-")[0], {
      status: task.status === "done" ? "todo" : "done",
    });
    if (updated) {
      const refreshed = expandRecurringTasks(localStorageManager.getTasks());
      setTasks(sortTasksByDate(refreshed));
    }
  };

  const handleDeleteTask = (id: string) => {
    const baseId = id.split("-")[0];
    const allTasks = localStorageManager.getTasks();
    const filtered = allTasks.filter((t) => t.id !== baseId);
    localStorageManager.setTasks(filtered);

    const refreshed = expandRecurringTasks(filtered);
    setTasks(sortTasksByDate(refreshed));

    toast({ title: "Task deleted" });
  };

  const toggleDay = (day: Weekday) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tasks</h1>
        <p className="text-muted-foreground">
          Manage daily and recurring tasks efficiently
        </p>
      </div>

      {/* ➕ Add New Task */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Task</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Task title..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateTask()}
              className="flex-1 min-w-[200px]"
            />
            <Input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="w-48"
            />
            <Button onClick={handleCreateTask}>
              <Plus className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>

          {/* 🔁 Recurring Task Controls */}
          <div className="flex flex-col gap-2 mt-2">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isRecurring}
                onCheckedChange={(checked) => setIsRecurring(!!checked)}
              />
              <span>Make this a recurring task</span>
            </label>

            {isRecurring && (
              <div className="flex flex-wrap gap-2 mt-1">
                {weekdays.map((day) => (
                  <Button
                    key={day}
                    variant={selectedDays.includes(day) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleDay(day)}
                  >
                    {day}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 📋 Task List */}
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Your Tasks</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const refreshed = expandRecurringTasks(
                localStorageManager.getTasks(),
              );
              setTasks(sortTasksByDate(refreshed));
              toast({
                title: "Recurring tasks refreshed for the next 7 days",
              });
            }}
          >
            <RefreshCcw className="h-4 w-4 mr-1" /> Refresh
          </Button>
        </CardHeader>

        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No tasks yet. Create one above!
            </p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-md hover-elevate"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Checkbox
                      checked={task.status === "done"}
                      onCheckedChange={() => toggleTask(task)}
                    />
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          task.status === "done"
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {task.title}
                      </p>

                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}

                      {task.isRecurring && (
                        <p className="text-[10px] text-chart-3 mt-1">
                          Repeats on: {task.daysOfWeek?.join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
