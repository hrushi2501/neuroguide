import { useCalmMode } from "@/contexts/CalmModeContext";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Brain } from "lucide-react";

export function CalmModePopup() {
  const { showPopup, dismissPopup, toggleCalmMode } = useCalmMode();

  const handleSwitchToCalmMode = () => {
    toggleCalmMode();
    dismissPopup();
  };

  return (
    <AlertDialog open={showPopup} onOpenChange={dismissPopup}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <Brain className="h-6 w-6 text-blue-600" />
            </div>
            <AlertDialogTitle className="text-xl">
              Feeling Overwhelmed?
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base leading-relaxed">
            We noticed you might be experiencing some frustration. Would you
            like to switch to <strong>Calm Mode</strong>? It simplifies the
            interface to help reduce stress and improve focus.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={dismissPopup}
            className="w-full sm:w-auto"
          >
            No Thanks
          </Button>
          <Button
            onClick={handleSwitchToCalmMode}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
          >
            Switch to Calm Mode
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
