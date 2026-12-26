import { createContext, useContext, useMemo, useState } from "react";

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  // Başlangıç değerini public/theme.js ilk boyamadan önce koyar.
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  const value = useMemo(
    () => ({
      isDark,
      toggle() {
        document.documentElement.classList.toggle("dark", !isDark);
        try {
          localStorage.setItem("theme", isDark ? "light" : "dark");
        } catch {
          // Tercih kaydedilemezse yalnız bu oturumda geçerli olur.
        }
        setIsDark(!isDark);
      },
    }),
    [isDark],
  );
  return <ThemeContext value={value}>{children}</ThemeContext>;
}
