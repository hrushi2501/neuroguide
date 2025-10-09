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

/**
 * Helpers: PBKDF2 password hashing and verification using Web Crypto API.
 * - We derive a 256-bit key from password + salt with PBKDF2 + SHA-256.
 * - store/send Base64(salt) and Base64(derivedKey).
 */

async function generateSalt(length = 16): Promise<Uint8Array> {
  const salt = window.crypto.getRandomValues(new Uint8Array(length));
  return salt;
}

function toBase64(bytes: ArrayBuffer | Uint8Array) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < u8.byteLength; i++) {
    binary += String.fromCharCode(u8[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string) {
  const binary = atob(b64);
  const len = binary.length;
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i++) u8[i] = binary.charCodeAt(i);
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
    ["deriveBits", "deriveKey"],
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
  ); // 256 bits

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

async function verifyPassword(
  password: string,
  storedHashB64: string,
  storedSaltB64: string,
  iterations = 120000,
) {
  const salt = fromBase64(storedSaltB64);
  const derived = await deriveKey(password, salt, iterations);
  const derivedB64 = toBase64(derived);
  return derivedB64 === storedHashB64;
}

// Login component
export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      toast({
        title: "Error",
        description: "Please enter username and password",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // fetch profile by username (server should return stored password hash + salt)
      const response = await fetch(
        `/api/profile/by-username?username=${encodeURIComponent(username)}`,
      );
      if (!response.ok) {
        if (response.status === 404) {
          toast({
            title: "User not found",
            description:
              "No account found with this username. Please sign up first.",
            variant: "destructive",
          });
          return;
        }
        throw new Error("Failed to fetch profile");
      }

      const profile = await response.json();

      // expect profile to include passwordHash and passwordSalt (both base64) if server stores credentials
      const { passwordHash, passwordSalt, userId } = profile;

      if (!passwordHash || !passwordSalt) {
        // Fallback: if server doesn't keep password, fail securely
        toast({
          title: "Error",
          description:
            "This account cannot be logged in with password (server configuration).",
          variant: "destructive",
        });
        return;
      }

      const ok = await verifyPassword(password, passwordHash, passwordSalt);
      if (!ok) {
        toast({
          title: "Invalid credentials",
          description: "Username or password is incorrect.",
          variant: "destructive",
        });
        return;
      }

      // Login succeeded
      login(profile.username, userId || profile.userId, profile.email);
      toast({
        title: "Welcome back!",
        description: `Logged in as ${profile.username}`,
      });
      setLocation("/home");
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: "Failed to login. Please try again.",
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
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                data-testid="input-login-username"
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
