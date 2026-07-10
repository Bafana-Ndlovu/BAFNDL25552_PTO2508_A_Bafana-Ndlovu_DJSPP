import { useContext } from "react";
// Shared context holds the selected genre used for filtering.
import { PodcastContext } from "../../context/PodcastContext";
import styles from "./GenreFilter.module.css";

/**
 * @param {{genres: {id:number,name:string}[]}} props – list of genres from data.
 */
export default function GenreFilter({ genres }) {
  // Currently selected genre ("all" or a numeric id as string) + its setter.
  const { genre, setGenre } = useContext(PodcastContext);

  return (
    <select
      className={styles.select}
      value={genre}
      // Update the shared genre filter when the user changes selection.
      onChange={(e) => setGenre(e.target.value)}
    >
      {/* Default option that clears the genre filter. */}
      <option value="all">All Genres</option>
      {/* One option per genre passed in from the static data. */}
      {genres.map((g) => (
        <option key={g.id} value={g.id}>
          {g.title}
        </option>
      ))}
    </select>
  );
}
