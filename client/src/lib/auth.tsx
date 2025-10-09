import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { localStorageManager } from "@/lib/localStorage";

interface User {
  id: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, userId?: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem("finguide_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      const profile = localStorageManager.getProfile();
      if (profile) {
        const demoUser = {
          id: profile.userId,
          username: profile.username,
        };
        setUser(demoUser);
        localStorage.setItem("finguide_user", JSON.stringify(demoUser));
      }
    }
    setIsLoading(false);
  }, []);

  const login = (username: string, userId?: string) => {
    const newUser = {
      id: userId || `user_${Date.now()}`,
      username,
    };
    setUser(newUser);
    localStorage.setItem("finguide_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("finguide_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
