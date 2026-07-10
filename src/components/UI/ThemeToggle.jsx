// Read the current theme and the toggle function from context.
import { useTheme } from "../../context/ThemeContext";
import styles from "./ThemeToggle.module.css";

/**
 * A button that toggles the app between light and dark mode.
 *
 * Shows a moon while in light mode (tap to go dark) and a sun while in dark
 * mode (tap to go light). The actual persistence and root-attribute updates
 * are handled by {@link ThemeContext}.
 *
 * @returns {JSX.Element}
 */
export default function ThemeToggle() {
  // theme = "light" | "dark"; toggleTheme flips it.
  const { theme, toggleTheme } = useTheme();
  // Convenience boolean for choosing the icon and labels.
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggleTheme}
      // Accessible label describes the action, not the current state.
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      {/* Sun means "switch to light" (shown in dark mode) and vice versa. */}
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}
