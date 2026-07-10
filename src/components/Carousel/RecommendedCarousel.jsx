import { useContext, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
// Full show list comes from the podcast context.
import { PodcastContext } from "../../context/PodcastContext";
import GenreTags from "../UI/GenreTags";
import styles from "./RecommendedCarousel.module.css";

/** How many shows to feature in the carousel. */
const FEATURED_COUNT = 12;

/**
 * Return `count` randomly selected items from an array (non-mutating).
 * @template T
 * @param {T[]} arr
 * @param {number} count
 * @returns {T[]}
 */
function pickRandom(arr, count) {
  // Copy first so we never shuffle the caller's array.
  const copy = [...arr];
  // Fisher–Yates shuffle: swap each element with a random earlier one.
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Take the first `count` items from the now-shuffled copy.
  return copy.slice(0, count);
}

/**
 * A horizontally scrollable "Recommended shows" carousel for the landing page.
 *
 * Features a randomised selection of shows (chosen once per mount). Users can
 * scroll by swipe/trackpad or the prev/next arrow buttons, which loop around at
 * the ends. Clicking a card navigates to that show's detail page, passing genre
 * IDs through router state (matching the PodcastCard behaviour).
 *
 * @returns {JSX.Element|null}
 */
export default function RecommendedCarousel() {
  // Full list of shows to pick recommendations from.
  const { allPodcasts } = useContext(PodcastContext);
  const navigate = useNavigate();
  // Ref to the scrollable track so the arrow buttons can scroll it.
  const trackRef = useRef(null);

  // Pick a random subset once, and only re-pick if the source list changes
  // (useMemo prevents reshuffling on every render).
  const featured = useMemo(
    () => pickRandom(allPodcasts, FEATURED_COUNT),
    [allPodcasts]
  );

  // Nothing to show yet (data still loading) — render nothing.
  if (!featured.length) return null;

  /**
   * Scroll the track by roughly one viewport, looping to the other end when
   * the current edge is reached.
   * @param {1 | -1} direction
   */
  const scrollByDir = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    // Scroll about 80% of the visible width per click.
    const amount = track.clientWidth * 0.8;
    // Are we already at the far right / far left edge?
    const atEnd =
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
    const atStart = track.scrollLeft <= 5;

    if (direction === 1 && atEnd) {
      // Next pressed at the end -> loop back to the very start.
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction === -1 && atStart) {
      // Prev pressed at the start -> loop to the very end.
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    } else {
      // Otherwise scroll one "page" in the requested direction.
      track.scrollBy({ left: amount * direction, behavior: "smooth" });
    }
  };

  return (
    <section className={styles.wrapper} aria-label="Recommended shows">
      <div className={styles.header}>
        <h2 className={styles.title}>✨ Recommended shows</h2>
        <div className={styles.arrows}>
          {/* Previous / next scroll buttons. */}
          <button
            className={styles.arrow}
            onClick={() => scrollByDir(-1)}
            aria-label="Previous shows"
          >
            ‹
          </button>
          <button
            className={styles.arrow}
            onClick={() => scrollByDir(1)}
            aria-label="Next shows"
          >
            ›
          </button>
        </div>
      </div>

      {/* The horizontally scrollable track (native overflow scroll = swipe). */}
      <div className={styles.track} ref={trackRef}>
        {featured.map((show) => (
          <button
            key={show.id}
            className={styles.card}
            // Clicking a card opens the show detail page, passing genre ids.
            onClick={() =>
              navigate(`/show/${show.id}`, { state: { genres: show.genres } })
            }
          >
            <img className={styles.image} src={show.image} alt={show.title} />
            <div className={styles.body}>
              <h3 className={styles.showTitle}>{show.title}</h3>
              {/* Genre tags for quick context. */}
              <GenreTags genres={show.genres} />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
