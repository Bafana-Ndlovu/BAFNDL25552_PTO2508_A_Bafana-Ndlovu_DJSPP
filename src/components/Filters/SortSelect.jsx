import { useContext } from "react";
// SORT_OPTIONS lists the choices; PodcastContext holds the active one.
import { SORT_OPTIONS, PodcastContext } from "../../context/PodcastContext";
import styles from "./SortSelect.module.css";

/**
 * Dropdown for choosing sort order.
 */
export default function SortSelect() {
  // Current sort key + its setter, shared via context.
  const { sortKey, setSortKey } = useContext(PodcastContext);

  return (
    <select
      className={styles.select}
      value={sortKey}
      // Update the shared sort key when the user picks a new option.
      onChange={(e) => setSortKey(e.target.value)}
    >
      {/* Render one <option> per available sort option. */}
      {SORT_OPTIONS.map((o) => (
        <option key={o.key} value={o.key}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
