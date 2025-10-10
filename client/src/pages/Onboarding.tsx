// src/pages/Onboarding.tsx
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
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Info } from "lucide-react";
import { z } from "zod";
import { localStorageManager } from "@/lib/localStorage";

/* ----------------- survey schema & adaptive calculator ----------------- */
const surveyQuestions = [
  {
    id: "q1",
    text: "When you're reading something new...",
    options: [
      { value: "A", label: "My eyes move ahead before my brain — I lose focus easily." },
      { value: "B", label: "I struggle to remember or pronounce certain words correctly." },
      { value: "C", label: "I keep re-reading lines to be sure I understood." },
      { value: "D", label: "I read smoothly and remember what I read." },
    ],
  },
  {
    id: "q2",
    text: "When working on a long task...",
    options: [
      { value: "A", label: "I start fast but get distracted midway." },
      { value: "B", label: "I take time because I mix up letters or notes." },
      { value: "C", label: "I overthink every detail and check repeatedly." },
      { value: "D", label: "I work steadily till it's done." },
    ],
  },
  {
    id: "q3",
    text: "When someone gives verbal instructions...",
    options: [
      { value: "A", label: "I remember the first few things, then forget the rest." },
      { value: "B", label: "I remember what they said but forget exact words or spellings later." },
      { value: "C", label: "I write it down immediately or I'll worry I'll forget." },
      { value: "D", label: "I can usually recall the instructions easily." },
    ],
  },
  {
    id: "q4",
    text: "Your relationship with time is...",
    options: [
      { value: "A", label: "What time? I always underestimate it!" },
      { value: "B", label: "I take longer to read or write than others." },
      { value: "C", label: "I'm always early because I fear being late." },
      { value: "D", label: "I manage time pretty well." },
    ],
  },
  {
    id: "q5",
    text: "When someone asks you to read aloud...",
    options: [
      { value: "A", label: "I get bored or zone out halfway." },
      { value: "B", label: "I skip or misread words and feel embarrassed." },
      { value: "C", label: "My heart races, even if I can read fine." },
      { value: "D", label: "I'm comfortable reading in front of others." },
    ],
  },
  {
    id: "q6",
    text: "When you make a mistake...",
    options: [
      { value: "A", label: "I laugh it off and move on quickly." },
      { value: "B", label: "I get frustrated and try hard not to repeat it." },
      { value: "C", label: "I dwell on it and replay it in my head." },
      { value: "D", label: "I learn and move on calmly." },
    ],
  },
  {
    id: "q7",
    text: "How does your mind feel during quiet moments?",
    options: [
      { value: "A", label: "Like 10 tabs open and music playing in all." },
      { value: "B", label: "I visualize random words, letters, or patterns." },
      { value: "C", label: "Overthinking — silence makes my thoughts louder." },
      { value: "D", label: "Peaceful, unless something big is happening." },
    ],
  },
  {
    id: "q8",
    text: "When learning something new...",
    options: [
      { value: "A", label: "I jump in hands-on — reading instructions bores me." },
      { value: "B", label: "I prefer someone showing me rather than reading text." },
      { value: "C", label: "I get nervous about doing it wrong and hesitate to start." },
      { value: "D", label: "I follow steps calmly and learn as I go." },
    ],
  },
  {
    id: "q9",
    text: "How do you usually take notes or remember things?",
    options: [
      { value: "A", label: "Random doodles, sticky notes, or mental pictures." },
      { value: "B", label: "Phonetic spellings or colored visuals to recall." },
      { value: "C", label: "Detailed lists with checkboxes to feel in control." },
      { value: "D", label: "Regular writing — nothing special." },
    ],
  },
  {
    id: "q10",
    text: "When you're under pressure...",
    options: [
      { value: "A", label: "I either hyperfocus or completely lose focus." },
      { value: "B", label: "I mix up letters or forget what I just read." },
      { value: "C", label: "My body feels tense — heart, stomach, or hands." },
      { value: "D", label: "I feel normal stress but can handle it." },
    ],
  },
  {
    id: "q11",
    text: "During conversations...",
    options: [
      { value: "A", label: "I interrupt without meaning to — thoughts come fast." },
      { value: "B", label: "I sometimes lose track of what word I was going to say." },
      { value: "C", label: "I second-guess every sentence before I speak." },
      { value: "D", label: "I speak naturally and stay in the flow." },
    ],
  },
  {
    id: "q12",
    text: "How do you feel about school/work tasks?",
    options: [
      { value: "A", label: "I get bored easily unless it's something exciting." },
      { value: "B", label: "Reading/writing tasks drain me more than others." },
      { value: "C", label: "I overthink deadlines and fear making mistakes." },
      { value: "D", label: "I manage fine — just regular ups and downs." },
    ],
  },
];

const surveyAnswersSchema = z
  .object({
    q1: z.string().optional(),
    q2: z.string().optional(),
    q3: z.string().optional(),
    q4: z.string().optional(),
    q5: z.string().optional(),
    q6: z.string().optional(),
    q7: z.string().optional(),
    q8: z.string().optional(),
    q9: z.string().optional(),
    q10: z.string().optional(),
    q11: z.string().optional(),
    q12: z.string().optional(),
  })
  .nullable();

export type UserProfileType = "normal" | "dyslexia" | "adhd" | "anxiety";
export interface AdaptiveSettings {
  profile: UserProfileType;
  fontStyle: "normal" | "dyslexic";
  density: "compact" | "comfortable" | "spacious";
  motion: "default" | "reduce";
  dataViz: "detailed" | "simple";
}

function calculateSettings(surveyResult: unknown): AdaptiveSettings {
  const parsed = surveyAnswersSchema.safeParse(surveyResult);
  const defaultSettings: AdaptiveSettings = {
    profile: "normal",
    fontStyle: "normal",
    density: "comfortable",
    motion: "default",
    dataViz: "detailed",
  };
  if (!parsed.success || !parsed.data) return defaultSettings;

  const answers = parsed.data;
  
  // Count A, B, C, D responses
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  
  Object.values(answers).forEach((answer) => {
    if (answer && (answer === "A" || answer === "B" || answer === "C" || answer === "D")) {
      counts[answer]++;
    }
  });

  // Find dominant letter
  let dominantLetter = "D";
  let maxCount = counts.D;
  
  if (counts.A > maxCount) {
    dominantLetter = "A";
    maxCount = counts.A;
  }
  if (counts.B > maxCount) {
    dominantLetter = "B";
    maxCount = counts.B;
  }
  if (counts.C > maxCount) {
    dominantLetter = "C";
    maxCount = counts.C;
  }

  // Map dominant letter to profile
  // A → ADHD, B → Dyslexia, C → Anxiety, D → Neurotypical
  switch (dominantLetter) {
    case "A":
      return {
        profile: "adhd",
        fontStyle: "normal",
        density: "comfortable",
        motion: "reduce",
        dataViz: "simple",
      };
    case "B":
      return {
        profile: "dyslexia",
        fontStyle: "dyslexic",
        density: "spacious",
        motion: "default",
        dataViz: "simple",
      };
    case "C":
      return {
        profile: "anxiety",
        fontStyle: "normal",
        density: "spacious",
        motion: "reduce",
        dataViz: "simple",
      };
    case "D":
    default:
      return defaultSettings;
  }
}

/* ----------------- Onboarding component ----------------- */
export default function Onboarding() {
  const [step, setStep] = useState(1); // main steps: 1 account, 2 contacts, 3 quiz
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    baselineIncome: "",
    currentBalance: "",
    spendingPattern: "steady" as "steady" | "variable" | "gig",
    emergencyContacts: [{ name: "", relation: "", phone: "", email: "" }],
  });

  // quiz state: one question at a time, index within surveyQuestions
  const [qIndex, setQIndex] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, string>>(
    {},
  );

  const handleSurveyChange = (questionId: string, answer: string) =>
    setSurveyAnswers((prev) => ({ ...prev, [questionId]: answer }));

  const addContactRow = () =>
    setFormData((p) => ({
      ...p,
      emergencyContacts: [
        ...p.emergencyContacts,
        { name: "", relation: "", phone: "", email: "" },
      ],
    }));

  const removeContactRow = (index: number) =>
    setFormData((p) => ({
      ...p,
      emergencyContacts: p.emergencyContacts.filter((_, i) => i !== index),
    }));

  // Validate step 1 (welcome page) before proceeding
  const validateStep1 = (): boolean => {
    // Check required fields
    if (!formData.username || !formData.password || !formData.email) {
      toast({
        title: "Missing Information",
        description: "Please enter username, email, and password",
        variant: "destructive",
      });
      return false;
    }

    if (!formData.baselineIncome || !formData.currentBalance) {
      toast({
        title: "Missing Financial Information",
        description: "Please enter your monthly salary and current balance",
        variant: "destructive",
      });
      return false;
    }

    // Validate password strength (backend requires: min 8 chars, uppercase, lowercase, number)
    if (formData.password.length < 8) {
      toast({
        title: "Weak Password",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return false;
    }
    if (!/[A-Z]/.test(formData.password)) {
      toast({
        title: "Weak Password",
        description: "Password must contain at least one uppercase letter",
        variant: "destructive",
      });
      return false;
    }
    if (!/[a-z]/.test(formData.password)) {
      toast({
        title: "Weak Password",
        description: "Password must contain at least one lowercase letter",
        variant: "destructive",
      });
      return false;
    }
    if (!/[0-9]/.test(formData.password)) {
      toast({
        title: "Weak Password",
        description: "Password must contain at least one number",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    try {
      // All validation already done in step 1
      const adaptiveSettings = calculateSettings(surveyAnswers);
      
      // Store adaptive settings locally
      localStorage.setItem(
        "adaptiveSettings",
        JSON.stringify(adaptiveSettings),
      );

      // Set initial calm mode based on neurodivergent profile
      const shouldStartInCalmMode = adaptiveSettings.profile === "anxiety";
      localStorage.setItem("calmMode", JSON.stringify(shouldStartInCalmMode));

      // Create account via secure signup endpoint
      const signupResponse = await apiRequest("/api/auth/signup", "POST", {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        baselineIncome: formData.baselineIncome,
        currentBalance: formData.currentBalance,
        spendingPattern: formData.spendingPattern,
        surveyResult: surveyAnswers,
        dyslexiaFontOptIn: adaptiveSettings.fontStyle === "dyslexic",
      });

      const userId = signupResponse.user.userId;
      const userProfile = signupResponse.user;

      // Store profile data in localStorage
      localStorageManager.setProfile(userProfile);

      // Create emergency contacts
      const createdContacts = [];
      for (const contact of formData.emergencyContacts) {
        if (contact.name && contact.phone) {
          const createdContact = await apiRequest("/api/emergency-contacts", "POST", {
            userId,
            ...contact,
          });
          createdContacts.push(createdContact);
        }
      }

      // Always store emergency contacts (even if empty) to prevent data leakage from previous sessions
      localStorageManager.setEmergencyContacts(createdContacts);

      // Login the user
      login(formData.username, userId, formData.email);
      toast({
        title: "Welcome to FinGuide!",
        description: "Your account has been created successfully.",
      });
      setLocation("/home");
    } catch (err: any) {
      console.error("Onboarding error:", err);
      const errorMessage = err?.error || err?.message || "Failed to complete signup";
      toast({
        title: "Signup Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const totalSteps = 3;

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
          {/* STEP 1: account */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <Label htmlFor="username">Choose a username <span className="text-destructive">*</span></Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  placeholder="Your name or nickname"
                  required
                  data-testid="input-username"
                />
              </div>

              <div>
                <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  required
                  data-testid="input-email"
                />
              </div>

              <div>
                <Label htmlFor="password">Create a password <span className="text-destructive">*</span></Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Choose a strong password"
                  required
                  data-testid="input-password"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Must be 8+ characters with uppercase, lowercase, and number. Securely encrypted with bcrypt.
                </p>
              </div>

              <div>
                <Label htmlFor="income">
                  Monthly Salary <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="income"
                  type="number"
                  value={formData.baselineIncome}
                  onChange={(e) =>
                    setFormData({ ...formData, baselineIncome: e.target.value })
                  }
                  placeholder="e.g., 3500"
                  required
                  data-testid="input-salary"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Your regular monthly income amount
                </p>
              </div>

              <div>
                <Label htmlFor="balance">
                  Current Balance <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="balance"
                  type="number"
                  value={formData.currentBalance}
                  onChange={(e) =>
                    setFormData({ ...formData, currentBalance: e.target.value })
                  }
                  placeholder="e.g., 1200"
                  required
                  data-testid="input-balance"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  How much money you currently have available
                </p>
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
                    >
                      {pattern}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: emergency contacts */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <CardTitle>Emergency Contacts (optional)</CardTitle>
              <p className="text-sm text-muted-foreground">
                Who should we show in Panic Mode? Add one or more contacts.
              </p>

              <div className="space-y-3">
                {formData.emergencyContacts.map((contact, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end"
                  >
                    <Input
                      placeholder="Name"
                      value={contact.name}
                      onChange={(e) =>
                        setFormData((p) => {
                          const copy = { ...p };
                          copy.emergencyContacts[idx].name = e.target.value;
                          return copy;
                        })
                      }
                    />
                    <Input
                      placeholder="Relation"
                      value={contact.relation}
                      onChange={(e) =>
                        setFormData((p) => {
                          const copy = { ...p };
                          copy.emergencyContacts[idx].relation = e.target.value;
                          return copy;
                        })
                      }
                    />
                    <div className="flex gap-2">
                      <Input
                        placeholder="Phone"
                        value={contact.phone}
                        onChange={(e) =>
                          setFormData((p) => {
                            const copy = { ...p };
                            copy.emergencyContacts[idx].phone = e.target.value;
                            return copy;
                          })
                        }
                      />
                      <Button
                        variant="outline"
                        onClick={() => removeContactRow(idx)}
                      >
                        Remove
                      </Button>
                    </div>
                    <Input
                      placeholder="Email (optional)"
                      value={contact.email}
                      onChange={(e) =>
                        setFormData((p) => {
                          const copy = { ...p };
                          copy.emergencyContacts[idx].email = e.target.value;
                          return copy;
                        })
                      }
                    />
                  </div>
                ))}

                <div>
                  <Button variant="outline" onClick={addContactRow}>
                    + Add another contact
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: improved quiz (one question at a time) */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <CardTitle>Personalize Your Experience</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  Question {qIndex + 1} of {surveyQuestions.length}
                </p>
              </div>

              {/* render current question */}
              <div className="space-y-4">
                {(() => {
                  const q = surveyQuestions[qIndex];
                  if (!q) return <div>Done</div>;

                  return (
                    <div className="space-y-4">
                      <Label className="text-lg font-medium">{q.text}</Label>
                      <div className="space-y-3">
                        {q.options.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => handleSurveyChange(q.id, option.value)}
                            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                              surveyAnswers[q.id] === option.value
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 hover-elevate"
                            }`}
                            data-testid={`quiz-option-${option.value}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                                surveyAnswers[q.id] === option.value
                                  ? "border-primary bg-primary"
                                  : "border-border"
                              }`}>
                                {surveyAnswers[q.id] === option.value && (
                                  <div className="w-3 h-3 bg-primary-foreground rounded-full" />
                                )}
                              </div>
                              <div className="flex-1">
                                <span className="font-medium text-foreground">
                                  {option.value}.
                                </span>{" "}
                                <span className="text-muted-foreground">
                                  {option.label}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* navigation for quiz questions */}
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (qIndex > 0) setQIndex(qIndex - 1);
                    else setStep(2);
                  }}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={() => {
                    // move to next question or finish
                    if (qIndex < surveyQuestions.length - 1)
                      setQIndex(qIndex + 1);
                    else {
                      // quiz finished; we could compute adaptive settings now and store them locally
                      const adaptiveSettings = calculateSettings(surveyAnswers);
                      localStorage.setItem(
                        "adaptiveSettings",
                        JSON.stringify(adaptiveSettings),
                      );
                      // go ahead and submit all data
                      handleSubmit();
                    }
                  }}
                  className="flex-1"
                  disabled={
                    // disable Next if current question not answered
                    (() => {
                      const q = surveyQuestions[qIndex];
                      if (!q) return false;
                      return !surveyAnswers[q.id];
                    })()
                  }
                >
                  {qIndex === surveyQuestions.length - 1
                    ? "Complete Setup"
                    : "Next Question"}
                </Button>
              </div>
            </div>
          )}

          {/* step navigation (main next/back when not inside qIndex) */}
          {step < 3 && (
            <div className="flex gap-3 pt-4">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={() => {
                  // Validate step 1 before proceeding
                  if (step === 1) {
                    if (validateStep1()) {
                      setStep(step + 1);
                    }
                  } else {
                    setStep(step + 1);
                  }
                }}
                className="flex-1"
                disabled={step === 1 && !formData.username}
              >
                {step === totalSteps ? "Complete Setup" : "Next"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
