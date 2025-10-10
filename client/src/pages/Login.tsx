// src/pages/Login.tsx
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
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { localStorageManager } from "@/lib/localStorage";

export default function Login() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!emailOrUsername.trim() || !password) {
      toast({
        title: "Error",
        description: "Please enter your email/username and password",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Try to login with the backend API
      const response = await apiRequest("/api/auth/login", "POST", {
        emailOrUsername: emailOrUsername.trim(),
        password,
      });

      const user = response.user;

      // Store profile data in localStorage
      localStorageManager.setProfile(user);

      // Fetch and store emergency contacts (always store, even if empty, to prevent data leakage)
      try {
        const contactsResponse = await fetch(`/api/emergency-contacts/${user.userId}`);
        if (contactsResponse.ok) {
          const contacts = await contactsResponse.json();
          localStorageManager.setEmergencyContacts(contacts || []);
        } else {
          // Clear contacts if fetch fails
          localStorageManager.setEmergencyContacts([]);
        }
      } catch (e) {
        console.error("Failed to fetch emergency contacts:", e);
        // Clear contacts on error to prevent showing stale data
        localStorageManager.setEmergencyContacts([]);
      }

      // Login succeeded - update auth context
      login(user.username, user.userId, user.email);
      
      toast({
        title: "Welcome back!",
        description: `Logged in as ${user.username}`,
      });
      
      setLocation("/home");
    } catch (error: any) {
      console.error("Login error:", error);
      
      // Always show generic error message to prevent user enumeration
      toast({
        title: "Login Failed",
        description: "Invalid email/username or password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-semibold text-xl">
              FG
            </div>
            <div>
              <CardTitle>Welcome to FinGuide</CardTitle>
              <CardDescription>Login to your account</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="emailOrUsername">Email or Username</Label>
              <Input
                id="emailOrUsername"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="Enter your email or username"
                data-testid="input-login-email"
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                data-testid="input-login-password"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-login-submit"
            >
              {isLoading ? "Logging in..." : "Login"}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              New user?{" "}
              <Link href="/signup">
                <a
                  className="text-primary hover:underline"
                  data-testid="link-signup"
                >
                  Sign up
                </a>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
