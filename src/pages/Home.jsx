// Browse UI pieces, imported from the components barrel.
import {
  SearchBar,
  SortSelect,
  GenreFilter,
  PodcastGrid,
  Pagination,
  Loading,
  Error,
} from "../components";
import styles from "./Home.module.css";
// Static genre list passed to the genre filter dropdown.
import { genres } from "../data";
// Loading/error flags come from the podcast context.
import { PodcastContext } from "../context/PodcastContext";
import { useContext } from "react";
// The recommended-shows carousel shown above the browse controls.
import RecommendedCarousel from "../components/Carousel/RecommendedCarousel";

/**
 * Home page of the Podcast Explorer app.
 *
 * - Displays the main podcast browsing interface.
 * - Includes search, genre filter, and sort controls.
 * - Shows a loading indicator or error message based on fetch state.
 * - Renders the podcast grid and pagination once data is loaded.
 *
 * Context:
 * - Consumes `PodcastContext` to access podcast data, loading, and error states.
 *
 * @returns {JSX.Element} The home page content with filters, results, and feedback states.
 */
export default function Home() {
  // We only need the fetch status here; the grid/pagination read data itself.
  const { loading, error } = useContext(PodcastContext);

  return (
    <main className={styles.main}>
      {/* Carousel only once data has loaded successfully. */}
      {!loading && !error && <RecommendedCarousel />}

      {/* Browse controls: search, genre filter, sort. */}
      <section className={styles.controls}>
        <SearchBar />
        <GenreFilter genres={genres} />
        <SortSelect />
      </section>

      {/* While fetching, show a spinner. */}
      {loading && <Loading message="Loading podcasts..." />}
      {/* On failure, show the error message. */}
      {error && (
        <Error message={`Error occurred while fetching podcasts: ${error}`} />
      )}

      {/* On success, show the results grid and pagination. */}
      {!loading && !error && (
        <>
          <PodcastGrid />
          <Pagination />
        </>
      )}
    </main>
  );
}
