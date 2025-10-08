import { SettingsModal } from "../SettingsModal";
import { ThemeProvider } from "@/lib/theme-provider";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function SettingsModalExample() {
  const [open, setOpen] = useState(true);
  
  return (
    <ThemeProvider>
      <div className="p-4">
        <Button onClick={() => setOpen(true)}>Open Settings</Button>
        <SettingsModal open={open} onClose={() => setOpen(false)} />
      </div>
    </ThemeProvider>
  );
}
