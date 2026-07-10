// React hooks used to build and consume this context.
import { createContext, useContext, useEffect, useState } from "react";

/**
 * A single favourited episode, stored with enough context to render it on the
 * Favourites page without another network request.
 *
 * @typedef {Object} FavouriteEpisode
 * @property {string} id - Stable unique key: `${showId}-s${season}-e${episode}`.
 * @property {string} showId - The parent show's id.
 * @property {string} showTitle - The parent show's title.
 * @property {number} seasonNumber - 1-based season number.
 * @property {string} seasonTitle - The season's title.
 * @property {string} seasonImage - Cover image for the season/episode.
 * @property {number} episodeNumber - 1-based episode number.
 * @property {string} episodeTitle - The episode's title.
 * @property {string} file - Audio file URL for playback.
 * @property {string} addedAt - ISO timestamp of when it was favourited.
 */

/**
 * Context exposing the favourites list plus helpers to query and mutate it.
 * @type {React.Context<Object>}
 */
const FavouritesContext = createContext();

// localStorage key where the favourites array is persisted.
const STORAGE_KEY = "djspp:favourites";

/**
 * Build the stable identifier for an episode within a show/season.
 *
 * @param {string|number} showId
 * @param {number} seasonNumber
 * @param {number} episodeNumber
 * @returns {string}
 */
export function makeEpisodeId(showId, seasonNumber, episodeNumber) {
  // Combine the three numbers so the same episode always maps to the same key
  // (used for favourites lookup and listening-progress lookup).
  return `${showId}-s${seasonNumber}-e${episodeNumber}`;
}

/**
 * Read the persisted favourites from localStorage, tolerating missing or
 * corrupt data.
 *
 * @returns {FavouriteEpisode[]}
 */
function loadFavourites() {
  try {
    // Grab the raw JSON string (null if nothing saved yet).
    const raw = localStorage.getItem(STORAGE_KEY);
    // Parse it if present, otherwise start with an empty list.
    return raw ? JSON.parse(raw) : [];
  } catch {
    // If the stored value is somehow corrupt, don't crash — start fresh.
    return [];
  }
}

/**
 * Provides favourites state and persists every change to localStorage.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export function FavouritesProvider({ children }) {
  // Initialise state from localStorage (lazy initializer runs once).
  const [favourites, setFavourites] = useState(loadFavourites);

  // Persist the whole list to localStorage whenever it changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
  }, [favourites]);

  /**
   * @param {string} id
   * @returns {boolean} Whether the episode is currently favourited.
   */
  const isFavourite = (id) =>
    // `some` short-circuits as soon as it finds a matching id.
    favourites.some((f) => f.id === id);

  /**
   * Add an episode to favourites if not already present. The `addedAt`
   * timestamp is stamped here.
   *
   * @param {Omit<FavouriteEpisode, "addedAt">} episode
   */
  const addFavourite = (episode) => {
    setFavourites((prev) =>
      // If it's already saved, return the list unchanged (no duplicates);
      // otherwise append a copy with the current timestamp.
      prev.some((f) => f.id === episode.id)
        ? prev
        : [...prev, { ...episode, addedAt: new Date().toISOString() }]
    );
  };

  /**
   * Remove an episode from favourites.
   * @param {string} id
   */
  const removeFavourite = (id) =>
    // Keep every favourite except the one whose id matches.
    setFavourites((prev) => prev.filter((f) => f.id !== id));

  /**
   * Add the episode if absent, remove it if present.
   * @param {Omit<FavouriteEpisode, "addedAt">} episode
   */
  const toggleFavourite = (episode) => {
    // Delegate to add/remove based on the current saved state.
    if (isFavourite(episode.id)) removeFavourite(episode.id);
    else addFavourite(episode);
  };

  // Bundle the list + helpers into the context value object.
  const value = {
    favourites,
    isFavourite,
    addFavourite,
    removeFavourite,
    toggleFavourite,
  };

  return (
    // Make favourites state available to the whole component tree.
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  );
}

/**
 * Convenience hook for consuming the favourites context.
 * @returns {Object}
 */
export function useFavourites() {
  return useContext(FavouritesContext);
}
