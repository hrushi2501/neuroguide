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

/* ---------- crypto helpers (same PBKDF2 helpers as in Login) ---------- */
async function generateSalt(length = 16): Promise<Uint8Array> {
  return window.crypto.getRandomValues(new Uint8Array(length));
}
function toBase64(bytes: ArrayBuffer | Uint8Array) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < u8.byteLength; i++) binary += String.fromCharCode(u8[i]);
  return btoa(binary);
}
function fromBase64(b64: string) {
  const binary = atob(b64);
  const u8 = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) u8[i] = binary.charCodeAt(i);
  return u8;
}
async function deriveKey(
  password: string,
  salt: Uint8Array,
  iterations = 120000,
) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return new Uint8Array(derivedBits);
}
async function hashPassword(password: string) {
  const salt = await generateSalt(16);
  const derived = await deriveKey(password, salt);
  return {
    salt: toBase64(salt),
    hash: toBase64(derived),
    iterations: 120000,
    algo: "PBKDF2-SHA256",
  };
}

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

  const handleSubmit = async () => {
    try {
      if (!formData.username || !formData.password || !formData.email) {
        toast({
          title: "Error",
          description: "Please complete account details",
          variant: "destructive",
        });
        return;
      }

      // Hash password client-side (mandatory encryption)
      const hashed = await hashPassword(formData.password);

      const userId = `user_${Date.now()}`;

      const monthlyIncome = parseFloat(formData.baselineIncome || "3500");
      const adaptiveSettings = calculateSettings(surveyAnswers);
      // store adaptive settings locally too
      localStorage.setItem(
        "adaptiveSettings",
        JSON.stringify(adaptiveSettings),
      );

      // Set initial calm mode based on neurodivergent profile
      // Anxiety profile → calm mode ON for reduced stress
      // ADHD/Dyslexia → normal mode with motion/font adjustments
      const shouldStartInCalmMode = adaptiveSettings.profile === "anxiety";
      localStorage.setItem("calmMode", JSON.stringify(shouldStartInCalmMode));

      // Create profile via API including passwordHash & salt (backend must store them securely)
      await apiRequest("/api/profile", "POST", {
        userId,
        username: formData.username,
        email: formData.email,
        baselineIncome: monthlyIncome.toString(),
        spendingPattern: formData.spendingPattern,
        surveyResult: surveyAnswers,
        dyslexiaFontOptIn: adaptiveSettings.fontStyle === "dyslexic",
        passwordHash: hashed.hash,
        passwordSalt: hashed.salt,
        passwordAlgo: hashed.algo,
        passwordIterations: hashed.iterations,
      });

      // post emergency contacts
      for (const contact of formData.emergencyContacts) {
        if (contact.name && contact.phone) {
          await apiRequest("/api/emergency-contacts", "POST", {
            userId,
            ...contact,
          });
        }
      }

      // sample transactions
      const incomeTx = [
        {
          merchant: "Direct Deposit - Employer",
          amount: monthlyIncome.toFixed(2),
          category: "Income",
          date: new Date(Date.now() - 3 * 86400000),
        },
      ];
      const expenseTx = [
        {
          merchant: "Whole Foods",
          amount: (-87.5).toFixed(2),
          category: "Food",
          date: new Date(),
        },
        {
          merchant: "Uber",
          amount: (-24.3).toFixed(2),
          category: "Transport",
          date: new Date(Date.now() - 86400000),
        },
        {
          merchant: "Netflix",
          amount: (-15.99).toFixed(2),
          category: "Entertainment",
          date: new Date(Date.now() - 172800000),
        },
      ];

      for (const tx of [...incomeTx, ...expenseTx]) {
        await apiRequest("/api/transactions", "POST", {
          userId,
          ...tx,
          currency: "USD",
        });
      }

      // create a starter task
      await apiRequest("/api/tasks", "POST", {
        userId,
        title: "Review monthly budget",
        status: "todo",
      });

      // Login the user in client-side auth
      login(formData.username, userId, formData.email);
      toast({
        title: "Welcome to FinGuide!",
        description: "Your account has been set up successfully.",
      });
      setLocation("/home");
    } catch (err) {
      console.error("Onboarding error:", err);
      toast({
        title: "Error",
        description: "Failed to complete onboarding",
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
                <Label htmlFor="username">Choose a username</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  placeholder="Your name or nickname"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <Label htmlFor="password">Create a password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Choose a strong password"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Password is encrypted locally — we only send a secure hash +
                  salt.
                </p>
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
                onClick={() => setStep(step + 1)}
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
