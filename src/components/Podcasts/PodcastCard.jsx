// Utility to render the "Updated ..." date nicely.
import { formatDate } from "../../utils/formatDate";
// Programmatic navigation to the detail page on click.
import { useNavigate } from "react-router-dom";
import styles from "./PodcastCard.module.css";
// Renders the genre id array as labelled tags.
import GenreTags from "../UI/GenreTags";

/**
 * Renders a single podcast preview card with image, title, number of seasons,
 * genres (as styled tags), and the last updated date.
 *
 * @param {Object} props
 * @param {Object} props.podcast - The podcast data object to display.
 * @param {string} props.podcast.id - Unique ID of the podcast.
 * @param {string} props.podcast.title - Title of the podcast.
 * @param {string} props.podcast.image - URL of the podcast image.
 * @param {number} props.podcast.seasons - Number of seasons available.
 * @param {string} props.podcast.updated - ISO date string for the last update.
 * @param {Array<Object>} props.genres - Array of genre objects for mapping IDs to titles.
 *
 * @returns {JSX.Element} The rendered podcast card component.
 */
export default function PodcastCard({ podcast }) {
  // Router helper used to move to the show's detail page.
  const navigate = useNavigate();

  // Navigate to /show/:id, passing the genre ids along in router state so the
  // detail page can render genre tags without another lookup.
  const handleNavigate = (preview) => {
    navigate(`/show/${preview.id}`, { state: { genres: preview.genres } });
  };

  return (
    // Clicking anywhere on the card opens the show.
    <div className={styles.card} onClick={() => handleNavigate(podcast)}>
      {/* Cover art. */}
      <img src={podcast.image} alt={podcast.title} />

      {/* Show title. */}
      <h3>{podcast.title}</h3>
      {/* Season count (this list endpoint returns a plain number here). */}
      <p className={styles.seasons}>{podcast.seasons} seasons</p>
      {/* Genre tags from the id array. */}
      <GenreTags genres={podcast.genres} />
      {/* Human-friendly last-updated date. */}
      <p className={styles.updatedText}>
        Updated {formatDate(podcast.updated)}
      </p>
    </div>
  );
}
