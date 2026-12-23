import { createContext, useContext, useMemo, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(
    () => localStorage.getItem("ld-theme") === "dark",
  );

  const toggleTheme = () => {
    setDark((current) => {
      const next = !current;
      localStorage.setItem("ld-theme", next ? "dark" : "light");
      return next;
    });
  };

  const value = useMemo(() => ({ dark, toggleTheme }), [dark]);

  return (
    <ThemeContext.Provider value={value}>
      <div className={dark ? "ld-dark" : ""}>{children}</div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }

  return context;
}
