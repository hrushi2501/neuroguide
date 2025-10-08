import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import type { Task } from "@shared/schema";

export default function TasksPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newTask, setNewTask] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const taskData = localStorageManager.getTasks();
    setTasks(taskData);
    setIsLoading(false);
  }, []);

  const handleCreateTask = () => {
    if (!newTask.trim()) return;
    
    const newTaskData = localStorageManager.addTask({
      userId: user?.id || "demo",
      title: newTask,
      dueDate: newTaskDueDate ? new Date(newTaskDueDate) : undefined,
      status: "todo",
    });

    setTasks([...localStorageManager.getTasks()]);
    setNewTask("");
    setNewTaskDueDate("");
    toast({ title: "Task created successfully" });
  };

  const toggleTask = (task: Task) => {
    const updated = localStorageManager.updateTask(task.id, {
      status: task.status === "done" ? "todo" : "done",
    });
    
    if (updated) {
      setTasks([...localStorageManager.getTasks()]);
    }
  };

  const handleDeleteTask = (id: string) => {
    const allTasks = localStorageManager.getTasks();
    const filtered = allTasks.filter(t => t.id !== id);
    localStorageManager.setTasks(filtered);
    setTasks(filtered);
    toast({ title: "Task deleted" });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tasks</h1>
        <p className="text-muted-foreground">Manage your to-do list with recurring tasks and reminders</p>
      </div>

      {/* Add New Task */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Task</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Task title..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleCreateTask()}
              data-testid="input-new-task"
            />
            <Input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="w-48"
              data-testid="input-task-date"
            />
            <Button
              onClick={handleCreateTask}
              data-testid="button-add-task"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Task List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No tasks yet. Create one above!</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 rounded-md hover-elevate"
                  data-testid={`task-item-${task.id}`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Checkbox
                      checked={task.status === "done"}
                      onCheckedChange={() => toggleTask(task)}
                      data-testid={`checkbox-task-${task.id}`}
                    />
                    <div className="flex-1">
                      <p className={`font-medium ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </p>
                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTask(task.id)}
                    data-testid={`button-delete-task-${task.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recurring Tasks Info */}
      <Card>
        <CardHeader>
          <CardTitle>Recurring Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Recurring task functionality will allow you to set up tasks that repeat daily, weekly, or on custom schedules.
            This feature is coming soon!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
