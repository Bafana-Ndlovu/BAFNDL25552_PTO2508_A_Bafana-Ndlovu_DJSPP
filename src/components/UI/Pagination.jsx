import { useContext } from "react";
// Pagination reads/writes the current page from the shared podcast context.
import { PodcastContext } from "../../context/PodcastContext";
import styles from "./Pagination.module.css";

/**
 * Numeric pagination bar.
 */
export default function Pagination() {
  // Current page, the setter, and how many pages exist in total.
  const { page, setPage, totalPages } = useContext(PodcastContext);

  // No need for pagination when there's only one page (or none).
  if (totalPages <= 1) return null;

  /**
   * Build page list.
   */
  // Create [1, 2, ..., totalPages] to render one button per page.
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className={styles.paginationWrapper}>
      {pages.map((p) => (
        <button
          key={p}
          // Highlight the button for the page we're currently on.
          className={`${styles.pageButton} ${p === page ? styles.active : ""}`}
          // Clicking a number jumps to that page.
          onClick={() => setPage(p)}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
