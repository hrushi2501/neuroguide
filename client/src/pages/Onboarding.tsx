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
    text: "I prefer larger text with generous spacing.",
    trait: "readability",
  },
  {
    id: "q2",
    text: "I find animations and moving elements distracting.",
    trait: "focus",
  },
  {
    id: "q3",
    text: "Complex charts overwhelm me; I prefer simple visuals.",
    trait: "clarity",
  },
  {
    id: "q4",
    text: "I like immediate notifications even if frequent.",
    trait: "immediacy",
  },
  {
    id: "q5",
    text: "I work best with clear step-by-step instructions.",
    trait: "guidance",
  },
  {
    id: "q6",
    text: "Which text sample is easiest to read for you?",
    trait: "readability_choice",
  },
  {
    id: "q7",
    text: "Do you prefer a simple list or a detailed chart when seeing spending?",
    trait: "dataViz",
  },
];

const surveyOptions = [
  "Strongly Disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly Agree",
];
const binaryOptions = ["Simple List", "Detailed Chart"];

const surveyAnswersSchema = z
  .object({
    q1: z.string().optional(),
    q2: z.string().optional(),
    q3: z.string().optional(),
    q4: z.string().optional(),
    q5: z.string().optional(),
    q6: z.string().optional(), // will be "sampleA"|"sampleB"|"sampleC"
    q7: z.string().optional(),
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
  const scores = { dyslexia: 0, adhd: 0, anxiety: 0 };
  const pointMap: Record<string, number> = { Agree: 1, "Strongly Agree": 2 };

  scores.dyslexia += pointMap[answers.q1 || ""] || 0;
  // q6 sample choices: if user picks sample with wider spacing which indicates dyslexia preference
  if (answers.q6 === "sampleC") scores.dyslexia += 2;
  scores.adhd += pointMap[answers.q2 || ""] || 0;
  scores.adhd += pointMap[answers.q5 || ""] || 0;
  scores.anxiety += pointMap[answers.q3 || ""] || 0;
  scores.anxiety += pointMap[answers.q4 || ""] || 0;

  let highestProfile: UserProfileType = "normal";
  let maxScore = 1.9;
  for (const [profile, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      highestProfile = profile as UserProfileType;
    }
  }

  switch (highestProfile) {
    case "dyslexia":
      return {
        profile: "dyslexia",
        fontStyle: "dyslexic",
        density: "spacious",
        motion: "default",
        dataViz: "simple",
      };
    case "adhd":
      return {
        profile: "adhd",
        fontStyle: "normal",
        density: "comfortable",
        motion: "reduce",
        dataViz: "simple",
      };
    case "anxiety":
      return {
        profile: "anxiety",
        fontStyle: "normal",
        density: "spacious",
        motion: "reduce",
        dataViz: "simple",
      };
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

  // --------- helper UI: render the interactive sample for q6 ---------
  function TextSampleButton({
    id,
    label,
    sampleStyle,
  }: {
    id: string;
    label: string;
    sampleStyle: React.CSSProperties;
  }) {
    const selected = surveyAnswers.q6 === id;
    return (
      <button
        onClick={() => handleSurveyChange("q6", id)}
        className={`w-full rounded-md p-3 border ${selected ? "border-primary bg-primary/10" : "border-border"} text-left`}
        style={{ display: "flex", gap: 12, alignItems: "center" }}
        type="button"
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              marginBottom: 6,
              fontSize: 12,
              color: "var(--muted-foreground)",
            }}
          >
            {label}
          </div>
          <div
            style={{ padding: 8, borderRadius: 6, background: "var(--card)" }}
          >
            <p style={{ margin: 0, ...sampleStyle }}>
              The quick brown fox jumps over the lazy dog.
            </p>
          </div>
        </div>
      </button>
    );
  }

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
            <div className="space-y-4 animate-in fade-in">
              <CardTitle>Personalize Your Experience</CardTitle>
              <p className="text-sm text-muted-foreground">
                We'll ask a few quick questions — one at a time.
              </p>

              {/* render current question */}
              <div className="mt-4">
                {(() => {
                  const q = surveyQuestions[qIndex];
                  if (!q) return <div>Done</div>;

                  // Special interactive question for q6 (text samples)
                  if (q.id === "q6") {
                    return (
                      <div className="space-y-3">
                        <Label className="font-medium">{q.text}</Label>
                        <div className="grid gap-3 md:grid-cols-3">
                          <TextSampleButton
                            id="sampleA"
                            label="Small text, tight spacing"
                            sampleStyle={{ fontSize: 12, lineHeight: 1.05 }}
                          />
                          <TextSampleButton
                            id="sampleB"
                            label="Medium text, medium spacing"
                            sampleStyle={{ fontSize: 14, lineHeight: 1.25 }}
                          />
                          <TextSampleButton
                            id="sampleC"
                            label="Larger text, wide spacing"
                            sampleStyle={{ fontSize: 16, lineHeight: 1.6 }}
                          />
                        </div>
                      </div>
                    );
                  }

                  // q7 is binary choice
                  if (q.id === "q7") {
                    return (
                      <div>
                        <Label className="font-medium">{q.text}</Label>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          {binaryOptions.map((opt) => (
                            <Button
                              key={opt}
                              variant={
                                surveyAnswers[q.id] === opt
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() => handleSurveyChange(q.id, opt)}
                            >
                              {opt}
                            </Button>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  // default Likert-style question
                  return (
                    <div>
                      <Label className="font-medium">{q.text}</Label>
                      <div className="grid grid-cols-5 gap-2 mt-3">
                        {surveyOptions.map((opt) => (
                          <Button
                            key={opt}
                            variant={
                              surveyAnswers[q.id] === opt
                                ? "default"
                                : "outline"
                            }
                            onClick={() => handleSurveyChange(q.id, opt)}
                            className="py-2 text-xs"
                          >
                            {opt}
                          </Button>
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
