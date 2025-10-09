import { Switch, Route, Redirect } from "wouter";
import { useEffect, useState, createContext, useContext } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppLayout } from "@/components/AppLayout";
import HomePage from "@/pages/HomePage";
import FinancesPage from "@/pages/FinancesPage";
import InsightsPage from "@/pages/InsightsPage";
import TasksPage from "@/pages/TasksPage";
import CommunityPage from "@/pages/CommunityPage";
import Onboarding from "@/pages/Onboarding";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";
import { initializeDemoData } from "@/lib/demoData";
import "./CalmMode.css";

/* 🌿 Calm Mode Context */
const CalmModeContext = createContext({
  isCalmMode: false,
  toggleCalmMode: () => {},
});

export const useCalmMode = () => useContext(CalmModeContext);

/* 🧭 Router Component */
function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/signup" component={Onboarding} />
        <Route path="/login" component={Login} />
        <Route path="/">
          <Redirect to="/login" />
        </Route>
        <Route component={Login} />
      </Switch>
    );
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/">
          <Redirect to="/home" />
        </Route>
        <Route path="/home" component={HomePage} />
        <Route path="/finances" component={FinancesPage} />
        <Route path="/insights" component={InsightsPage} />
        <Route path="/tasks" component={TasksPage} />
        <Route path="/community" component={CommunityPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

/* 🌿 Main App Component */
function App() {
  const [isCalmMode, setIsCalmMode] = useState(false);

  useEffect(() => {
    initializeDemoData();
  }, []);

  const toggleCalmMode = () => setIsCalmMode((prev) => !prev);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <TooltipProvider>
            <CalmModeContext.Provider value={{ isCalmMode, toggleCalmMode }}>
              <div className={`app ${isCalmMode ? "calm-mode" : ""}`}>
                <Toaster />
                <Router />
              </div>
            </CalmModeContext.Provider>
          </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
