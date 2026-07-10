import PodcastCard from "./PodcastCard";
// The grid pulls the current page of results straight from context.
import { PodcastContext } from "../../context/PodcastContext";
import styles from "./PodcastGrid.module.css";
import { useContext } from "react";

/**
 * PodcastGrid Component
 *
 * Renders a responsive grid of podcast preview cards using filtered and paginated
 * podcast data from context. Each card displays a podcast’s metadata including
 * title, image, genres, season count, and last updated date.
 *
 * If the filtered list is empty, it displays a user-friendly "no results" message.
 *
 * @component
 * @param {Object} props - Component props
 * @param {{id: number, name: string}[]} props.genres - Array of genre definitions used to resolve genre IDs in each podcast
 *
 * @returns {JSX.Element} A grid of <PodcastCard> components or a message if no results are found
 */
export default function PodcastGrid() {
  // `podcasts` is already filtered, sorted and paginated by the provider.
  const { podcasts } = useContext(PodcastContext);

  // Nothing matched the current search/filters — show a friendly message.
  if (!podcasts.length) {
    return (
      <p className={styles.noResults}>
        No podcasts match your search or filters.
      </p>
    );
  }

  return (
    <>
      <div className={styles.grid}>
        {/* One card per show on the current page. */}
        {podcasts.map((podcast) => (
          <PodcastCard key={podcast.id} podcast={podcast} />
        ))}
      </div>
    </>
  );
}
