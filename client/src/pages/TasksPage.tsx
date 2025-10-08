import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Calendar } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TasksPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newTask, setNewTask] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");

  const { data: tasks = [] } = useQuery<any[]>({
    queryKey: ["/api/tasks", user?.id],
    enabled: !!user?.id,
  });

  const createTask = useMutation({
    mutationFn: async (task: any) => {
      return apiRequest("/api/tasks", "POST", {
        userId: user?.id,
        ...task,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", user?.id] });
      setNewTask("");
      setNewTaskDueDate("");
      toast({ title: "Task created successfully" });
    },
  });

  const updateTask = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return apiRequest(`/api/tasks/${id}`, "PATCH", {
        userId: user?.id,
        ...updates,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", user?.id] });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/tasks/${id}`, "DELETE", { userId: user?.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", user?.id] });
      toast({ title: "Task deleted" });
    },
  });

  const handleCreateTask = () => {
    if (!newTask.trim()) return;
    
    createTask.mutate({
      title: newTask,
      dueDate: newTaskDueDate ? new Date(newTaskDueDate) : null,
      status: "todo",
    });
  };

  const toggleTask = (task: any) => {
    updateTask.mutate({
      id: task.id,
      updates: {
        status: task.status === "completed" ? "todo" : "completed",
      },
    });
  };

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
              disabled={createTask.isPending}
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
                      checked={task.status === "completed"}
                      onCheckedChange={() => toggleTask(task)}
                      data-testid={`checkbox-task-${task.id}`}
                    />
                    <div className="flex-1">
                      <p className={`font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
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
                    onClick={() => deleteTask.mutate(task.id)}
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
