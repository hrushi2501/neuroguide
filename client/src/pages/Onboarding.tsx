import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Info } from "lucide-react";

// The new survey questions
const surveyQuestions = [
  { id: "q1", text: "I prefer text that is larger and more spaced out." },
  { id: "q2", text: "I find animations and moving elements distracting." },
  { id: "q3", text: "Complex charts and dense data displays can be overwhelming." },
  { id: "q4", text: "I prefer to be notified of updates immediately, even if they are frequent." },
  { id: "q5", text: "I work best with clear, step-by-step instructions for tasks." },
  { id: "q6", text: "When viewing your spending, do you prefer a simple list or a detailed, colorful chart?" },
  { id: "q7", text: "Would you find it helpful if financial terms had a small explainer icon next to them?" },
];
const surveyOptions = ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"];
const binaryOptions = ["Simple List", "Detailed Chart"];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    baselineIncome: "",
    spendingPattern: "steady" as "steady" | "variable" | "gig",
    emergencyContacts: [{ name: "", relation: "", phone: "", email: "" }],
  });
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, string>>({});

  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSurveyChange = (questionId: string, answer: string) => {
    setSurveyAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  // RESTORED: The original, complete handleSubmit function
  const handleSubmit = async () => {
    try {
      const userId = `user_${Date.now()}`;
      const monthlyIncome = parseFloat(formData.baselineIncome || "3500");

      // Create profile with new survey results
      await apiRequest("/api/profile", "POST", {
        userId,
        username: formData.username,
        baselineIncome: monthlyIncome.toString(),
        spendingPattern: formData.spendingPattern,
        surveyResult: surveyAnswers, // UPDATED to use new survey data
        dyslexiaFontOptIn: surveyAnswers.q1 === "Agree" || surveyAnswers.q1 === "Strongly Agree", // Example of deriving a setting
      });

      // Create emergency contacts if provided
      for (const contact of formData.emergencyContacts) {
        if (contact.name && contact.phone) {
          await apiRequest("/api/emergency-contacts", "POST", {
            userId,
            ...contact,
          });
        }
      }

      // Generate realistic transactions (income + expenses)
      const incomeTx = [{ merchant: "Direct Deposit - Employer", amount: monthlyIncome.toFixed(2), category: "Income", date: new Date(Date.now() - 3 * 86400000) }];
      const expenseTx = [
        { merchant: "Whole Foods", amount: (-87.5).toFixed(2), category: "Food", date: new Date() },
        { merchant: "Uber", amount: (-24.3).toFixed(2), category: "Transport", date: new Date(Date.now() - 86400000) },
        { merchant: "Netflix", amount: (-15.99).toFixed(2), category: "Entertainment", date: new Date(Date.now() - 172800000) },
      ];
      const sampleTransactions = [...incomeTx, ...expenseTx];
      for (const tx of sampleTransactions) {
        await apiRequest("/api/transactions", "POST", {
          userId,
          ...tx,
          currency: "USD",
        });
      }

      // Add sample task
      await apiRequest("/api/tasks", "POST", {
        userId,
        title: "Review monthly budget",
        status: "todo",
      });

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

  const totalSteps = 3; // RESTORED: Back to 3 steps

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Welcome to FinGuide</CardTitle>
          <CardDescription>Let's personalize your experience.</CardDescription>
          <div className="mt-4 flex gap-2">
            {[...Array(totalSteps)].map((_, i) => (
              <div
                key={i + 1}
                className={`h-2 flex-1 rounded-full transition-colors ${i + 1 <= step ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <Label htmlFor="username">What should we call you?</Label>
                <Input id="username" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} placeholder="Your name or nickname" />
              </div>
              <div>
                <Label htmlFor="income">Monthly baseline income (optional)</Label>
                <Input id="income" type="number" value={formData.baselineIncome} onChange={(e) => setFormData({ ...formData, baselineIncome: e.target.value })} placeholder="e.g., 3500" />
              </div>
              <div>
                <Label>Income pattern</Label>
                <div className="flex gap-2 mt-2">
                  {(["steady", "variable", "gig"] as const).map((pattern) => (
                    <Button key={pattern} variant={formData.spendingPattern === pattern ? "default" : "outline"} onClick={() => setFormData({ ...formData, spendingPattern: pattern })} className="flex-1 capitalize">
                      {pattern}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in">
              <CardTitle>Personalize Your Experience</CardTitle>
              {surveyQuestions.map((q, index) => (
                <div key={q.id}>
                  <Label className="font-normal">{index + 1}. {q.text} {q.id === 'q7' && <Info className="inline h-4 w-4 ml-1 text-muted-foreground" />}</Label>
                  <div className={`grid gap-2 mt-2 ${q.id === 'q6' ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-5'}`}>
                    {(q.id === 'q6' ? binaryOptions : surveyOptions).map(option => (
                      <Button key={option} variant={surveyAnswers[q.id] === option ? "default" : "outline"} onClick={() => handleSurveyChange(q.id, option)} className="flex-1 h-auto py-2">{option}</Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
                <div>
                  <Label>Emergency Contact (optional)</Label>
                  <p className="text-sm text-muted-foreground mb-3">Someone to display if you use the panic button</p>
                </div>
                <div className="space-y-3">
                  <Input value={formData.emergencyContacts[0].name} onChange={(e) => setFormData({ ...formData, emergencyContacts: [{ ...formData.emergencyContacts[0], name: e.target.value }] })} placeholder="Name" />
                  <Input value={formData.emergencyContacts[0].relation} onChange={(e) => setFormData({ ...formData, emergencyContacts: [{ ...formData.emergencyContacts[0], relation: e.target.value }] })} placeholder="Relation (e.g., Mom, Friend)" />
                  <Input value={formData.emergencyContacts[0].phone} onChange={(e) => setFormData({ ...formData, emergencyContacts: [{ ...formData.emergencyContacts[0], phone: e.target.value }] })} placeholder="Phone number" />
                </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Back
              </Button>
            )}
            <Button
              onClick={() => {
                if (step < totalSteps) {
                  setStep(step + 1);
                } else {
                  handleSubmit();
                }
              }}
              className="flex-1"
              disabled={(step === 1 && !formData.username) || (step === 2 && Object.keys(surveyAnswers).length !== surveyQuestions.length)}
            >
              {step === totalSteps ? "Complete Setup" : "Next"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}