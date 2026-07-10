// React hooks for context creation, consumption, state and persistence.
import { createContext, useContext, useEffect, useState } from "react";

/**
 * Per-episode listening progress record.
 *
 * @typedef {Object} ProgressEntry
 * @property {number} position - Last playback position in seconds.
 * @property {number} duration - Total episode duration in seconds.
 * @property {boolean} finished - Whether the episode was played to the end.
 * @property {string} updatedAt - ISO timestamp of the last update.
 */

/**
 * Context holding a map of episodeId -> {@link ProgressEntry}, persisted to
 * localStorage so listening history survives reloads and sessions.
 * @type {React.Context<Object>}
 */
const ListeningProgressContext = createContext();

// localStorage key for the progress map.
const STORAGE_KEY = "djspp:progress";

/** An episode is considered finished when within 15s of the end. */
const FINISHED_THRESHOLD = 15;

/**
 * @returns {Record<string, ProgressEntry>}
 */
function loadProgress() {
  try {
    // Read the saved progress map (an object keyed by episode id).
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    // Corrupt data -> start with an empty history rather than crashing.
    return {};
  }
}

/**
 * Provides listening-progress state and persistence.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export function ListeningProgressProvider({ children }) {
  // The full progress map, seeded from localStorage on first render.
  const [progress, setProgress] = useState(loadProgress);

  // Persist the whole map whenever any entry changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  /**
   * Record the latest playback position for an episode. Automatically flags
   * the episode as finished once playback is near the end.
   *
   * @param {string} id
   * @param {number} position
   * @param {number} duration
   */
  const saveProgress = (id, position, duration) => {
    // Ignore calls before we know the id/duration (e.g. metadata not loaded).
    if (!id || !duration) return;

    setProgress((prev) => ({
      // Keep all existing entries...
      ...prev,
      // ...and overwrite (or create) the one for this episode.
      [id]: {
        position,
        duration,
        // Stay finished if it already was, or become finished once we're
        // within FINISHED_THRESHOLD seconds of the end.
        finished:
          (prev[id] && prev[id].finished) ||
          position >= duration - FINISHED_THRESHOLD,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  /**
   * Explicitly mark an episode as finished (called when playback ends).
   * @param {string} id
   * @param {number} [duration]
   */
  const markFinished = (id, duration) => {
    if (!id) return;
    setProgress((prev) => ({
      ...prev,
      [id]: {
        // Snap position to the end; fall back to any known duration.
        position: duration ?? (prev[id] ? prev[id].duration : 0),
        duration: duration ?? (prev[id] ? prev[id].duration : 0),
        finished: true,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  /**
   * @param {string} id
   * @returns {ProgressEntry|undefined}
   */
  const getProgress = (id) => progress[id];

  /** Clear all listening history. */
  const resetHistory = () => setProgress({});

  // Expose the map plus read/write helpers to consumers.
  const value = {
    progress,
    saveProgress,
    markFinished,
    getProgress,
    resetHistory,
  };

  return (
    <ListeningProgressContext.Provider value={value}>
      {children}
    </ListeningProgressContext.Provider>
  );
}

/**
 * Convenience hook for consuming listening-progress context.
 * @returns {Object}
 */
export function useListeningProgress() {
  return useContext(ListeningProgressContext);
}
