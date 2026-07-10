// useRef gives us a stable handle to the <audio> DOM node and a mutable
// "last saved" timestamp; the other hooks manage context/state/effects.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
// The player reads/writes listening progress (resume position, finished flag).
import { useListeningProgress } from "./ListeningProgressContext";

/**
 * The episode currently loaded into the global player.
 *
 * @typedef {Object} PlayingEpisode
 * @property {string} id - Stable episode id (see makeEpisodeId).
 * @property {string} title - Episode title.
 * @property {string} showTitle - Parent show title.
 * @property {string} image - Cover image URL.
 * @property {string} file - Audio file URL.
 */

/**
 * Context for the app-wide audio player. A single <audio> element lives in the
 * provider (which is mounted above the router), so playback continues
 * seamlessly while the user navigates between pages.
 * @type {React.Context<Object>}
 */
const AudioPlayerContext = createContext();

/** How often (ms) to persist playback position while playing. */
const SAVE_INTERVAL_MS = 5000;

/**
 * Provides global audio playback state and controls.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export function AudioPlayerProvider({ children }) {
  // Direct reference to the <audio> DOM element (set via ref below).
  const audioRef = useRef(null);
  // Timestamp of the last progress save, used to throttle writes.
  const lastSaveRef = useRef(0);
  // Progress helpers: persist position, flag finished, and read saved position.
  const { saveProgress, markFinished, getProgress } = useListeningProgress();

  // Which episode is loaded (null = nothing playing, player is hidden).
  const [currentEpisode, setCurrentEpisode] = useState(null);
  // Whether audio is currently playing (drives the play/pause icon).
  const [isPlaying, setIsPlaying] = useState(false);
  // Live playback position in seconds (updates the seek bar + time label).
  const [currentTime, setCurrentTime] = useState(0);
  // Total length of the current episode in seconds.
  const [duration, setDuration] = useState(0);
  // Output volume from 0 (silent) to 1 (full).
  const [volume, setVolumeState] = useState(1);
  // Whether audio is muted (independent of the volume value).
  const [muted, setMuted] = useState(false);

  /**
   * Load and play an episode. If the same episode is already loaded, this just
   * toggles play/pause instead of restarting it.
   *
   * @param {PlayingEpisode} episode
   */
  const playEpisode = (episode) => {
    // Clicking the already-loaded episode should pause/resume, not restart.
    if (currentEpisode && currentEpisode.id === episode.id) {
      togglePlay();
      return;
    }
    // Otherwise load the new episode and reset the time/duration readouts;
    // the effect below reacts to this change and starts playback.
    setCurrentEpisode(episode);
    setCurrentTime(0);
    setDuration(0);
  };

  /** Toggle play/pause on the currently loaded episode. */
  const togglePlay = () => {
    const audio = audioRef.current;
    // Nothing to do if there's no audio element or no loaded episode.
    if (!audio || !currentEpisode) return;
    // Drive the native element directly; our onPlay/onPause handlers then
    // update React state to match.
    if (audio.paused) audio.play();
    else audio.pause();
  };

  /**
   * Seek to an absolute time (seconds) in the current episode.
   * @param {number} time
   */
  const seek = (time) => {
    const audio = audioRef.current;
    if (!audio) return;
    // Move the playhead, then update state so the UI reflects it immediately.
    audio.currentTime = time;
    setCurrentTime(time);
  };

  /**
   * Skip forwards (positive) or backwards (negative) by a number of seconds,
   * clamped to the episode bounds.
   * @param {number} delta
   */
  const skip = (delta) => {
    const audio = audioRef.current;
    if (!audio) return;
    // Clamp between 0 and the episode duration so we never seek out of range.
    const next = Math.min(
      Math.max(0, audio.currentTime + delta),
      audio.duration || 0
    );
    audio.currentTime = next;
    setCurrentTime(next);
  };

  /**
   * Set the output volume (0–1). Unmutes automatically when raised above 0.
   * @param {number} value
   */
  const setVolume = (value) => {
    setVolumeState(value);
    // Dragging the slider up should cancel an active mute.
    if (value > 0 && muted) setMuted(false);
  };

  /** Toggle mute on/off. */
  const toggleMute = () => setMuted((m) => !m);

  // When a new episode is selected, point the <audio> at its file, resume from
  // any saved position, and start playback.
  useEffect(() => {
    const audio = audioRef.current;
    // Bail if the element isn't ready or nothing is loaded.
    if (!audio || !currentEpisode) return;

    // Load the new source file.
    audio.src = currentEpisode.file;
    // Look up any saved progress for this episode.
    const saved = getProgress(currentEpisode.id);
    // Resume only if there's a real, unfinished saved position.
    const resumeAt =
      saved && !saved.finished && saved.position > 0 ? saved.position : 0;

    // We can only seek/play once the browser knows the file's metadata.
    const startPlayback = () => {
      if (resumeAt) {
        audio.currentTime = resumeAt; // jump to where we left off
        setCurrentTime(resumeAt);
      }
      audio.play().catch(() => {
        /* Autoplay may be blocked until a user gesture; ignore. */
      });
    };

    // Run startPlayback once, when metadata has loaded, then clean up.
    audio.addEventListener("loadedmetadata", startPlayback, { once: true });
    return () => audio.removeEventListener("loadedmetadata", startPlayback);
    // We intentionally depend only on currentEpisode (not getProgress, etc.).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEpisode]);

  // Keep the audio element's volume/mute in sync with state (also re-applied
  // whenever a new episode loads).
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      audio.muted = muted;
    }
  }, [volume, muted, currentEpisode]);

  // Warn the user before reloading/closing the tab while audio is playing so
  // they don't accidentally interrupt playback.
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isPlaying) {
        // The combination below is what triggers the browser's native
        // "Leave site?" confirmation dialog.
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    // Remove the listener when playback stops or the provider unmounts.
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isPlaying]);

  /** Sync React state with the audio element's timeupdate events. */
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    // Fires several times per second — update the live position.
    setCurrentTime(audio.currentTime);

    // Throttle progress writes so we don't hit localStorage every tick.
    const now = Date.now();
    if (currentEpisode && now - lastSaveRef.current > SAVE_INTERVAL_MS) {
      lastSaveRef.current = now;
      saveProgress(currentEpisode.id, audio.currentTime, audio.duration);
    }
  };

  /** Once metadata loads, record the episode's total duration. */
  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (audio) setDuration(audio.duration || 0);
  };

  /** When playback reaches the end, stop and mark the episode finished. */
  const handleEnded = () => {
    setIsPlaying(false);
    if (currentEpisode) markFinished(currentEpisode.id, duration);
  };

  /** On pause, update state and save the exact position we stopped at. */
  const handlePause = () => {
    setIsPlaying(false);
    const audio = audioRef.current;
    if (audio && currentEpisode) {
      saveProgress(currentEpisode.id, audio.currentTime, audio.duration);
    }
  };

  // Everything the UI (player bar, play buttons) needs to read or control.
  const value = {
    currentEpisode,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    playEpisode,
    togglePlay,
    seek,
    skip,
    setVolume,
    toggleMute,
  };

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
      {/* The single, always-mounted audio element that survives navigation.
          Its native events feed back into React state via the handlers. */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={handlePause}
        onEnded={handleEnded}
      />
    </AudioPlayerContext.Provider>
  );
}

/**
 * Convenience hook for consuming the audio player context.
 * @returns {Object}
 */
export function useAudioPlayer() {
  return useContext(AudioPlayerContext);
}
