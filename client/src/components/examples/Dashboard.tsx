import { Dashboard } from "../Dashboard";
import { ThemeProvider } from "@/lib/theme-provider";

export default function DashboardExample() {
  return (
    <ThemeProvider>
      <Dashboard />
    </ThemeProvider>
  );
}
