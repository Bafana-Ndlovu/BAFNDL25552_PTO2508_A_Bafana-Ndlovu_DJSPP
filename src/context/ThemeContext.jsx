// createContext makes the context object; useContext reads it; the effect/state
// hooks drive the theme value and its side effects.
import { createContext, useContext, useEffect, useState } from "react";

/**
 * Context that exposes the active colour theme ("light" | "dark") and a
 * toggle function. The selected theme is persisted to localStorage and
 * applied to the document root via a `data-theme` attribute, which drives
 * the CSS custom properties defined in index.css.
 *
 * @type {React.Context<{theme: string, toggleTheme: () => void}>}
 */
const ThemeContext = createContext();

// Single source of truth for the localStorage key, namespaced to this app.
const STORAGE_KEY = "djspp:theme";

/**
 * Determine the initial theme: a previously saved choice wins, otherwise we
 * respect the operating system's colour-scheme preference.
 *
 * @returns {"light" | "dark"} The theme to start with.
 */
function getInitialTheme() {
  // Read any theme the user picked on a previous visit.
  const saved = localStorage.getItem(STORAGE_KEY);
  // Only trust it if it's one of our two valid values.
  if (saved === "light" || saved === "dark") return saved;

  // No saved choice — fall back to the OS-level dark-mode preference.
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

/**
 * Provides theme state to the whole app and keeps <html data-theme> and
 * localStorage in sync whenever the theme changes.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export function ThemeProvider({ children }) {
  // Lazy initializer (pass the function, don't call it) so getInitialTheme
  // only runs once, on first render.
  const [theme, setTheme] = useState(getInitialTheme);

  // Whenever `theme` changes: reflect it on <html> (so CSS updates) and
  // remember the choice for next time.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  /** Flip between light and dark mode. */
  const toggleTheme = () =>
    // Use the functional updater so we always toggle the latest value.
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  return (
    // Expose the current theme and the toggle to every descendant.
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Convenience hook for consuming the theme context.
 * @returns {{theme: string, toggleTheme: () => void}}
 */
export function useTheme() {
  // Thin wrapper so components import `useTheme` instead of context internals.
  return useContext(ThemeContext);
}
