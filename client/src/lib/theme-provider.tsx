import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
type FontSize = "small" | "medium" | "large" | "xl";
type FontStyle = "normal" | "larger" | "dyslexic";
type UIMode = "default" | "simplify" | "visual";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  fontStyle: FontStyle;
  setFontStyle: (style: FontStyle) => void;
  uiMode: UIMode;
  setUIMode: (mode: UIMode) => void;
  motionReduced: boolean;
  setMotionReduced: (reduced: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [fontSize, setFontSize] = useState<FontSize>("medium");
  const [fontStyle, setFontStyle] = useState<FontStyle>("normal");
  const [uiMode, setUIMode] = useState<UIMode>("default");
  const [motionReduced, setMotionReduced] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as Theme;
    const savedFontSize = localStorage.getItem("fontSize") as FontSize;
    const savedFontStyle = localStorage.getItem("fontStyle") as FontStyle;
    const savedUIMode = localStorage.getItem("uiMode") as UIMode;
    const savedMotion = localStorage.getItem("motionReduced") === "true";

    if (savedTheme) setTheme(savedTheme);
    if (savedFontSize) setFontSize(savedFontSize);
    if (savedFontStyle) setFontStyle(savedFontStyle);
    if (savedUIMode) setUIMode(savedUIMode);
    setMotionReduced(savedMotion);
  }, []);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    const root = document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("fontSize", fontSize);
    const root = document.documentElement;
    const sizeMap = { small: "0.875", medium: "1", large: "1.125", xl: "1.25" };
    root.style.fontSize = `${sizeMap[fontSize]}rem`;
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("fontStyle", fontStyle);
    const root = document.documentElement;
    if (fontStyle === "dyslexic") {
      root.style.fontFamily = "OpenDyslexic, 'Comic Sans MS', sans-serif";
    } else if (fontStyle === "larger") {
      root.style.fontFamily = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
      root.style.letterSpacing = "0.02em";
    } else {
      root.style.fontFamily = "";
      root.style.letterSpacing = "";
    }
  }, [fontStyle]);

  useEffect(() => {
    localStorage.setItem("uiMode", uiMode);
  }, [uiMode]);

  useEffect(() => {
    localStorage.setItem("motionReduced", String(motionReduced));
    if (motionReduced) {
      document.documentElement.style.setProperty("--transition-duration", "0s");
    } else {
      document.documentElement.style.setProperty("--transition-duration", "200ms");
    }
  }, [motionReduced]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        fontSize,
        setFontSize,
        fontStyle,
        setFontStyle,
        uiMode,
        setUIMode,
        motionReduced,
        setMotionReduced,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
