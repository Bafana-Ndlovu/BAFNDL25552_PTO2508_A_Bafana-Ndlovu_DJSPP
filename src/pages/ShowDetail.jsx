import { useEffect, useState } from "react";
// useParams reads :id from the URL; useLocation reads router state (genres).
import { useParams, useLocation } from "react-router-dom";
// API helper to fetch one full show by id.
import { fetchSinglePodcast } from "../api/fetchPata";
import { Loading, Error, PodcastDetail } from "../components";

/**
 * ShowDetail page component for displaying detailed information about a single podcast.
 *
 * - Extracts the podcast ID from the URL using React Router's `useParams`.
 * - Optionally retrieves genre data from navigation state via `useLocation`.
 * - Fetches podcast data from the API on mount using `fetchSinglePodcast`.
 * - Displays a loading state, error message, or the detailed podcast view.
 *
 * Components used:
 * - `Loading` while fetching data
 * - `Error` if fetch fails
 * - `PodcastDetail` when data is successfully retrieved
 *
 * @returns {JSX.Element} The detailed view of a selected podcast.
 */
export default function ShowDetail() {
  // The show id from the /show/:id route.
  const { id } = useParams();
  // Genre ids passed via router state when navigating from a card/carousel.
  const location = useLocation();
  const { genres } = location.state || {};

  // Local state for the fetched show + request status.
  const [podcast, setPodcast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch the full show once, when the component mounts.
  useEffect(() => {
    fetchSinglePodcast(id, setPodcast, setError, setLoading);
  }, []);

  return (
    <>
      {/* Spinner while the request is in flight. */}
      {loading && <Loading message="Loading podcast..." />}

      {/* Error message if the fetch failed. */}
      {error && (
        <Error message={`Error occurred while fetching podcast: ${error}`} />
      )}
      {/* Full detail view once data is available. */}
      {!loading && !error && (
        <PodcastDetail podcast={podcast} genres={genres} />
      )}
    </>
  );
}
