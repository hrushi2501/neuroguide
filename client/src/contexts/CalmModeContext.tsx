import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { localStorageManager } from "@/lib/localStorage";

interface CalmModeContextType {
  isCalmMode: boolean;
  toggleCalmMode: () => void;
  isTransitioning: boolean;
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
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [negativeCount, setNegativeCount] = useState(() =>
    localStorageManager.getNegativeStateCount(),
  );
  const [showPopup, setShowPopup] = useState(false);
  const [showPanicOverlay, setShowPanicOverlay] = useState(false);
  
  // Check user's motion preference
  const prefersReducedMotion = useReducedMotion();

  const toggleCalmMode = () => {
    if (prefersReducedMotion) {
      // Instant toggle for users who prefer reduced motion
      const newMode = !isCalmMode;
      setIsCalmMode(newMode);
      localStorageManager.setCalmMode(newMode);
    } else {
      // Smooth animated toggle for users who allow motion
      setIsTransitioning(true);
      
      setTimeout(() => {
        const newMode = !isCalmMode;
        setIsCalmMode(newMode);
        localStorageManager.setCalmMode(newMode);
        
        setTimeout(() => setIsTransitioning(false), 500);
      }, 150);
    }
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
        isTransitioning,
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
      {prefersReducedMotion ? (
        // No animation wrapper for users who prefer reduced motion
        <div className="h-full w-full">{children}</div>
      ) : (
        // Smooth animated wrapper for users who allow motion
        <motion.div
          key={isCalmMode ? "calm" : "normal"}
          initial={{ opacity: 0.8, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="h-full w-full"
        >
          {children}
        </motion.div>
      )}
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
