import { useState, useEffect, useContext } from "react";
// Shared context holds the actual search term used for filtering.
import { PodcastContext } from "../../context/PodcastContext";
import styles from "./SearchBar.module.css";

/**
 * Search input with debounced update.
 */
export default function SearchBar() {
  // `search` is the committed term; `setSearch` pushes a new one to context.
  const { search, setSearch } = useContext(PodcastContext);
  // Local state mirrors what the user is typing, updated on every keystroke.
  const [value, setValue] = useState(search);

  // Debounce input (300ms) to avoid rapid updates.
  useEffect(() => {
    // Wait 300ms after the last keystroke before committing the search term.
    const id = setTimeout(() => setSearch(value), 300);
    // If the user types again within 300ms, cancel the pending update.
    return () => clearTimeout(id);
  }, [value]);

  return (
    <input
      type="search"
      placeholder="Search podcasts…"
      value={value}
      // Update local state immediately; context is updated after the debounce.
      onChange={(e) => setValue(e.target.value)}
      className={styles.searchInput}
    />
  );
}
