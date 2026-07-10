// React + the hooks used for context, data fetching, and derived state.
import React, { createContext, useEffect, useState } from "react";
// API helper that fetches the full list of shows.
import { fetchPodcasts } from "../api/fetchPata";

/**
 * React context for managing podcast-related state and filters.
 * Provides access to podcast data, pagination, filtering, and sorting.
 *
 * @typedef {Object} Podcast
 * @property {number} id - Unique identifier for the podcast.
 * @property {string} title - Title of the podcast.
 * @property {string} updated - ISO string of the last updated date.
 * @property {number[]} genres - Array of genre IDs.
 */

/**
 * Context object used throughout the app to consume podcast data and control logic.
 * @type {React.Context<Object>}
 */
export const PodcastContext = createContext();

/**
 * List of available sorting options used in the UI.
 * Each option includes a `key` used for internal logic and a `label` for display.
 *
 * @type {{key: string, label: string}[]}
 */
export const SORT_OPTIONS = [
  { key: "default", label: "Default" }, // original API order
  { key: "date-desc", label: "Newest" }, // most recently updated first
  { key: "date-asc", label: "Oldest" }, // least recently updated first
  { key: "title-asc", label: "Title A → Z" }, // alphabetical
  { key: "title-desc", label: "Title Z → A" }, // reverse alphabetical
];

/**
 * PodcastProvider component.
 *
 * Wraps child components and provides podcast-related data and control state via context.
 * Fetches podcast data on mount and enables dynamic filtering, sorting, and pagination.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components that consume the context.
 * @returns {JSX.Element} Provider wrapping the application content.
 */
export function PodcastProvider({ children }) {
  // The complete, unfiltered list of shows from the API.
  const [allPodcasts, setAllPodcasts] = useState([]);
  // True while the initial fetch is in flight.
  const [loading, setLoading] = useState(true);
  // Holds an error message string if the fetch fails.
  const [error, setError] = useState(null);

  // --- User-controlled browse state ---
  const [search, setSearch] = useState(""); // current search query
  const [sortKey, setSortKey] = useState("date-desc"); // active sort option
  const [genre, setGenre] = useState("all"); // selected genre id or "all"
  const [page, setPage] = useState(1); // current pagination page (1-based)
  const [pageSize, setPageSize] = useState(10); // items shown per page

  /**
   * Fetch podcast data from the API when the provider mounts.
   */
  useEffect(() => {
    // Empty dependency array => runs once on mount.
    fetchPodcasts(setAllPodcasts, setError, setLoading);
  }, []);

  /**
   * Reset to the first page when filters change.
   */
  useEffect(() => {
    // Without this, changing a filter could leave you on a now-empty page.
    setPage(1);
  }, [search, sortKey, genre]);

  /**
   * Dynamically calculate the number of items per page based on screen width.
   */
  useEffect(() => {
    const calculatePageSize = () => {
      const screenW = window.innerWidth;
      // On small screens, use a fixed page size of 10.
      if (screenW <= 1024) {
        setPageSize(10);
        return;
      }
      // On larger screens, fit roughly two rows of cards to the width.
      const cardWidth = 260; // approx card width incl. gap
      const maxRows = 2; // aim for two rows per page
      const columns = Math.floor(screenW / cardWidth);
      const pageSize = columns * maxRows;
      setPageSize(pageSize);
    };

    // Calculate once now, then recalc whenever the window resizes.
    calculatePageSize();
    window.addEventListener("resize", calculatePageSize);
    // Clean up the listener on unmount.
    return () => window.removeEventListener("resize", calculatePageSize);
  }, []);

  /**
   * Apply filtering and sorting to the full dataset based on search input,
   * selected genre, and sort option.
   *
   * @returns {Podcast[]} Filtered and sorted list of podcasts.
   */
  const applyFilters = () => {
    // Work on a copy so we never mutate the original fetched array.
    let data = [...allPodcasts];

    // 1) Text search on the title (case-insensitive), if a query is present.
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((p) => p.title.toLowerCase().includes(q));
    }

    // 2) Genre filter, unless "all" is selected.
    if (genre !== "all") {
      data = data.filter((p) => p.genres.includes(Number(genre)));
    }

    // 3) Sort according to the chosen option.
    switch (sortKey) {
      case "title-asc":
        data.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "title-desc":
        data.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "date-asc":
        data.sort((a, b) => new Date(a.updated) - new Date(b.updated));
        break;
      case "date-desc":
        data.sort((a, b) => new Date(b.updated) - new Date(a.updated));
        break;
      case "default":
      default:
        // Leave in original API order.
        break;
    }

    return data;
  };

  // Derived data (recomputed each render from the state above):
  const filtered = applyFilters(); // full filtered+sorted list
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize)); // page count
  const currentPage = Math.min(page, totalPages); // clamp page into range
  const paged = filtered.slice(
    // Slice out just the items for the current page.
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  /**
   * Context value provided to consumers.
   */
  const value = {
    loading,
    error,
    search,
    setSearch,
    sortKey,
    setSortKey,
    genre,
    setGenre,
    page: currentPage,
    setPage,
    totalPages,
    podcasts: paged, // the page currently shown in the grid
    allPodcastsCount: filtered.length, // total matches (for messaging)
    allPodcasts, // full list (used by the carousel/detail pages)
  };

  return (
    <PodcastContext.Provider value={value}>{children}</PodcastContext.Provider>
  );
}
