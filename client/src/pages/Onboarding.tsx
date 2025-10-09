import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    baselineIncome: "",
    spendingPattern: "steady" as "steady" | "variable" | "gig",
    neurodivergentScreening: "none",
    emergencyContacts: [{ name: "", relation: "", phone: "", email: "" }],
  });
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async () => {
    try {
      const userId = `user_${Date.now()}`;

      // 1️⃣ Create profile
      const profile = {
        userId,
        username: formData.username,
        baselineIncome: formData.baselineIncome || "0",
        spendingPattern: formData.spendingPattern,
        surveyResult: {
          neurodivergentScreening: formData.neurodivergentScreening,
        },
        dyslexiaFontOptIn: formData.neurodivergentScreening === "dyslexia",
      };

      await apiRequest("/api/profile", "POST", profile);
      localStorageManager.setProfile({
        id: userId, // ✅ required
        userId,
        username: formData.username,
        baselineIncome: formData.baselineIncome || null,
        spendingPattern: formData.spendingPattern || null,
        surveyResult: {
          neurodivergentScreening: formData.neurodivergentScreening,
        },
        dyslexiaFontOptIn: formData.neurodivergentScreening === "dyslexia",
        createdAt: new Date(), // ✅ required
        updatedAt: new Date(), // ✅ required
      });

      // 2️⃣ Create emergency contacts if provided
      const contacts: any[] = [];
      for (const contact of formData.emergencyContacts) {
        if (contact.name && contact.phone) {
          const saved = { userId, ...contact };
          await apiRequest("/api/emergency-contacts", "POST", saved);
          contacts.push(saved);
        }
      }
      localStorageManager.setEmergencyContacts?.(contacts); // if manager supports it

      // 3️⃣ Add sample transactions
      const sampleTransactions = [
        {
          merchant: "Whole Foods",
          amount: "87.50",
          category: "Food",
          date: new Date(),
        },
        {
          merchant: "Uber",
          amount: "24.30",
          category: "Transport",
          date: new Date(Date.now() - 86400000),
        },
        {
          merchant: "Netflix",
          amount: "15.99",
          category: "Entertainment",
          date: new Date(Date.now() - 172800000),
        },
      ];

      localStorageManager.setTransactions(
        sampleTransactions.map((tx) => ({
          id: `tx_${Date.now()}_${Math.random()}`,
          userId,
          merchant: tx.merchant,
          amount: tx.amount,
          category: tx.category,
          date: tx.date,
          createdAt: new Date(),
          currency: "USD",
          tags: null,
          note: null,
        })),
      );

      // 4️⃣ Add sample task
      const demoTask = {
        userId,
        title: "Review monthly budget",
        status: "todo",
      };
      await apiRequest("/api/tasks", "POST", demoTask);
      localStorageManager.setTasks([
        {
          id: `task_${Date.now()}_${Math.random()}`,
          userId,
          title: "Review monthly budget",
          status: "todo",
          createdAt: new Date(),
          description: null,
          dueDate: null,
          recurrenceRule: null,
          reminderChannels: null,
        },
      ]);

      // 5️⃣ Finalize onboarding
      login(formData.username, userId);
      toast({
        title: "Welcome to FinGuide!",
        description: "Your account has been set up successfully.",
      });
      setLocation("/home");
    } catch (error) {
      console.error("Onboarding error:", error);
      toast({
        title: "Error",
        description: "Failed to complete onboarding",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Welcome to FinGuide</CardTitle>
          <CardDescription>
            Let's get you set up in a few quick steps
          </CardDescription>
          <div className="mt-4 flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full ${
                  s <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="username">What should we call you?</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  placeholder="Your name or nickname"
                  data-testid="input-username"
                />
              </div>
              <div>
                <Label htmlFor="income">
                  Monthly baseline income (optional)
                </Label>
                <Input
                  id="income"
                  type="number"
                  value={formData.baselineIncome}
                  onChange={(e) =>
                    setFormData({ ...formData, baselineIncome: e.target.value })
                  }
                  placeholder="e.g., 3500"
                  data-testid="input-income"
                />
              </div>
              <div>
                <Label>Income pattern</Label>
                <div className="flex gap-2 mt-2">
                  {(["steady", "variable", "gig"] as const).map((pattern) => (
                    <Button
                      key={pattern}
                      variant={
                        formData.spendingPattern === pattern
                          ? "default"
                          : "outline"
                      }
                      onClick={() =>
                        setFormData({ ...formData, spendingPattern: pattern })
                      }
                      className="flex-1 capitalize"
                      data-testid={`button-pattern-${pattern}`}
                    >
                      {pattern}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label>Neurodivergent support (optional)</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  This helps us customize the interface for your needs
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {["none", "ADHD", "dyslexia", "anxiety"].map((option) => (
                    <Button
                      key={option}
                      variant={
                        formData.neurodivergentScreening === option
                          ? "default"
                          : "outline"
                      }
                      onClick={() =>
                        setFormData({
                          ...formData,
                          neurodivergentScreening: option,
                        })
                      }
                      className="capitalize"
                      data-testid={`button-screening-${option}`}
                    >
                      {option === "none" ? "None" : option}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <Label>Emergency Contact (optional)</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  Someone we can display if you use the panic button
                </p>
              </div>
              <div className="space-y-3">
                <Input
                  value={formData.emergencyContacts[0].name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContacts: [
                        {
                          ...formData.emergencyContacts[0],
                          name: e.target.value,
                        },
                      ],
                    })
                  }
                  placeholder="Name"
                  data-testid="input-contact-name"
                />
                <Input
                  value={formData.emergencyContacts[0].relation}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContacts: [
                        {
                          ...formData.emergencyContacts[0],
                          relation: e.target.value,
                        },
                      ],
                    })
                  }
                  placeholder="Relation (e.g., Mom, Friend, Therapist)"
                  data-testid="input-contact-relation"
                />
                <Input
                  value={formData.emergencyContacts[0].phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContacts: [
                        {
                          ...formData.emergencyContacts[0],
                          phone: e.target.value,
                        },
                      ],
                    })
                  }
                  placeholder="Phone number"
                  data-testid="input-contact-phone"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="flex-1"
                data-testid="button-back"
              >
                Back
              </Button>
            )}
            <Button
              onClick={() => {
                if (step < 3) {
                  setStep(step + 1);
                } else {
                  handleSubmit();
                }
              }}
              className="flex-1"
              disabled={step === 1 && !formData.username}
              data-testid="button-next"
            >
              {step === 3 ? "Complete Setup" : "Next"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
