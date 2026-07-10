// Access favourites state + the toggle helper.
import { useFavourites } from "../../context/FavouritesContext";
import styles from "./FavouriteButton.module.css";

/**
 * Heart toggle for favouriting/unfavouriting an episode.
 *
 * Renders a filled heart when the episode is saved and an outline heart
 * otherwise, giving clear visual feedback. Persistence is handled by
 * {@link FavouritesContext}.
 *
 * @param {Object} props
 * @param {Object} props.episode - Full favourite episode payload (without addedAt).
 * @returns {JSX.Element}
 */
export default function FavouriteButton({ episode }) {
  // isFavourite checks saved state; toggleFavourite adds/removes.
  const { isFavourite, toggleFavourite } = useFavourites();
  // Is this episode currently in the favourites list?
  const active = isFavourite(episode.id);

  return (
    <button
      type="button"
      // Add an "active" class when favourited (for styling the border, etc.).
      className={`${styles.fav} ${active ? styles.active : ""}`}
      // Toggle favourite state on click.
      onClick={() => toggleFavourite(episode)}
      // aria-pressed communicates the on/off state to assistive tech.
      aria-pressed={active}
      aria-label={active ? "Remove from favourites" : "Add to favourites"}
      title={active ? "Remove from favourites" : "Add to favourites"}
    >
      {/* Filled heart = saved, outline heart = not saved. */}
      {active ? "❤️" : "🤍"}
    </button>
  );
}
