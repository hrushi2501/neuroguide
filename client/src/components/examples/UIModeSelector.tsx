import { UIModeSelector } from "../UIModeSelector";
import { ThemeProvider } from "@/lib/theme-provider";

export default function UIModeSelectorExample() {
  return (
    <ThemeProvider>
      <div className="p-6">
        <UIModeSelector />
      </div>
    </ThemeProvider>
  );
}
