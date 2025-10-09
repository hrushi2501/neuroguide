import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { localStorageManager } from "@/lib/localStorage";

interface CalmModeContextType {
  isCalmMode: boolean;
  toggleCalmMode: () => void;
  negativeCount: number;
  incrementNegative: () => void;
  resetNegative: () => void;
  showPopup: boolean;
  dismissPopup: () => void;
  showPanicOverlay: boolean;
  triggerPanicOverlay: () => void;
  dismissPanicOverlay: () => void;
}

const CalmModeContext = createContext<CalmModeContextType | undefined>(
  undefined,
);

export function CalmModeProvider({ children }: { children: ReactNode }) {
  const [isCalmMode, setIsCalmMode] = useState(() =>
    localStorageManager.getCalmMode(),
  );
  const [negativeCount, setNegativeCount] = useState(() =>
    localStorageManager.getNegativeStateCount(),
  );
  const [showPopup, setShowPopup] = useState(false);
  const [showPanicOverlay, setShowPanicOverlay] = useState(false);

  const toggleCalmMode = () => {
    const newMode = !isCalmMode;
    setIsCalmMode(newMode);
    localStorageManager.setCalmMode(newMode);
  };

  const incrementNegative = () => {
    const newCount = negativeCount + 1;
    setNegativeCount(newCount);
    localStorageManager.setNegativeStateCount(newCount);

    // First negative -> show popup
    if (newCount === 1) {
      setShowPopup(true);
    }

    // 3+ negatives -> trigger panic overlay
    if (newCount >= 3) {
      setShowPanicOverlay(true);
    }
  };

  const resetNegative = () => {
    setNegativeCount(0);
    localStorageManager.setNegativeStateCount(0);
  };

  const dismissPopup = () => {
    setShowPopup(false);
  };

  const triggerPanicOverlay = () => {
    setShowPanicOverlay(true);
  };

  const dismissPanicOverlay = () => {
    setShowPanicOverlay(false);
    resetNegative();
  };

  return (
    <CalmModeContext.Provider
      value={{
        isCalmMode,
        toggleCalmMode,
        negativeCount,
        incrementNegative,
        resetNegative,
        showPopup,
        dismissPopup,
        showPanicOverlay,
        triggerPanicOverlay,
        dismissPanicOverlay,
      }}
    >
      {children}
    </CalmModeContext.Provider>
  );
}

export function useCalmMode() {
  const context = useContext(CalmModeContext);
  if (!context) {
    throw new Error("useCalmMode must be used within CalmModeProvider");
  }
  return context;
}
