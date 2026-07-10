import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Favourites.module.css";
// Favourites list + listening progress come from their contexts.
import { useFavourites } from "../context/FavouritesContext";
import { useListeningProgress } from "../context/ListeningProgressContext";
// Reuse the same play + favourite controls as the detail page.
import PlayButton from "../components/Player/PlayButton";
import FavouriteButton from "../components/Favourites/FavouriteButton";

/**
 * Sorting options for the favourites list.
 * @type {{key: string, label: string}[]}
 */
const SORT_OPTIONS = [
  { key: "added-desc", label: "Newest added" }, // most recent first
  { key: "added-asc", label: "Oldest added" }, // oldest first
  { key: "title-asc", label: "Title A → Z" }, // alphabetical
  { key: "title-desc", label: "Title Z → A" }, // reverse alphabetical
];

/**
 * Format an ISO timestamp as a friendly date + time, e.g. "10 Jul 2026, 14:32".
 * @param {string} iso
 * @returns {string}
 */
function formatAdded(iso) {
  const d = new Date(iso);
  // Locale-aware short date plus 24h time.
  return d.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Favourites page.
 *
 * Lists every favourited episode, sorted by the selected option and then
 * grouped by show title. Each entry shows its show/season, the date it was
 * added, a listening-progress bar, and play/unfavourite controls. Also offers
 * a button to clear all listening history.
 *
 * @returns {JSX.Element}
 */
export default function Favourites() {
  // The saved episodes.
  const { favourites } = useFavourites();
  // Progress lookup + the "reset history" action.
  const { getProgress, resetHistory } = useListeningProgress();
  // Which sort option is active (defaults to newest first).
  const [sortKey, setSortKey] = useState("added-desc");

  // Sort the flat list, then group by show while preserving that order.
  const grouped = useMemo(() => {
    // 1) Sort a copy of the favourites by the chosen option.
    const sorted = [...favourites].sort((a, b) => {
      switch (sortKey) {
        case "added-asc":
          return new Date(a.addedAt) - new Date(b.addedAt);
        case "title-asc":
          return a.episodeTitle.localeCompare(b.episodeTitle);
        case "title-desc":
          return b.episodeTitle.localeCompare(a.episodeTitle);
        case "added-desc":
        default:
          return new Date(b.addedAt) - new Date(a.addedAt);
      }
    });

    // 2) Group the sorted list into a Map keyed by show title. Because we
    //    insert in sorted order, each show's episodes keep that order.
    const groups = new Map();
    for (const fav of sorted) {
      if (!groups.has(fav.showTitle)) groups.set(fav.showTitle, []);
      groups.get(fav.showTitle).push(fav);
    }
    // Convert to an array of [showTitle, episodes[]] for rendering.
    return [...groups.entries()];
    // Recompute only when the list or sort option changes.
  }, [favourites, sortKey]);

  return (
    <main className={styles.main}>
      <div className={styles.head}>
        <h2 className={styles.heading}>❤️ Your Favourites</h2>
        {/* Tools (sort + reset) only make sense when there are favourites. */}
        {favourites.length > 0 && (
          <div className={styles.tools}>
            <label className={styles.sortLabel}>
              Sort:
              {/* Sort selector drives the useMemo above. */}
              <select
                className={styles.sort}
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            {/* Clear all listening history (with a confirm prompt). */}
            <button
              className={styles.reset}
              onClick={() => {
                if (window.confirm("Clear all listening history?"))
                  resetHistory();
              }}
            >
              Reset listening history
            </button>
          </div>
        )}
      </div>

      {favourites.length === 0 ? (
        // Empty state with a link back to browse.
        <div className={styles.empty}>
          <p>You haven't favourited any episodes yet.</p>
          <Link to="/" className={styles.browse}>
            Browse podcasts →
          </Link>
        </div>
      ) : (
        // Render one section per show group.
        grouped.map(([showTitle, episodes]) => (
          <section key={showTitle} className={styles.group}>
            <h3 className={styles.groupTitle}>
              {showTitle}
              {/* Count of favourites within this show. */}
              <span className={styles.groupCount}>{episodes.length}</span>
            </h3>

            <ul className={styles.list}>
              {episodes.map((fav) => {
                // Saved progress for this favourite (if any).
                const progress = getProgress(fav.id);
                // Percentage listened, for the little progress bar.
                const percent =
                  progress && progress.duration
                    ? Math.min(
                        100,
                        (progress.position / progress.duration) * 100
                      )
                    : 0;

                return (
                  <li key={fav.id} className={styles.item}>
                    {/* Episode/season artwork. */}
                    <img
                      className={styles.art}
                      src={fav.seasonImage}
                      alt=""
                    />
                    <div className={styles.info}>
                      {/* Episode title. */}
                      <p className={styles.epTitle}>{fav.episodeTitle}</p>
                      {/* Season + episode numbers. */}
                      <p className={styles.epMeta}>
                        Season {fav.seasonNumber} · Episode {fav.episodeNumber}
                      </p>
                      {/* When it was added to favourites. */}
                      <p className={styles.added}>
                        Added {formatAdded(fav.addedAt)}
                      </p>
                      {/* Progress bar, shown only if there's progress. */}
                      {(percent > 0 || (progress && progress.finished)) && (
                        <div className={styles.progressRow}>
                          <div className={styles.progressTrack}>
                            <div
                              className={styles.progressFill}
                              style={{
                                width: progress?.finished
                                  ? "100%"
                                  : `${percent}%`,
                              }}
                            />
                          </div>
                          <span className={styles.progressLabel}>
                            {progress?.finished
                              ? "✓ Finished"
                              : `${Math.round(percent)}%`}
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Play into the global player + unfavourite. */}
                    <div className={styles.actions}>
                      <PlayButton episode={fav} />
                      <FavouriteButton episode={fav} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}
