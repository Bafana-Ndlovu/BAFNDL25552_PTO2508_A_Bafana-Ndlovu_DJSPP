// Access the global player's state and controls.
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import styles from "./PlayButton.module.css";

/**
 * A play / pause button for a single episode, wired to the global player.
 *
 * Reflects the player state: shows a pause icon when this exact episode is the
 * one currently playing, otherwise a play icon. Clicking loads the episode into
 * the global player (or toggles it if already loaded).
 *
 * @param {Object} props
 * @param {Object} props.episode - Normalised episode (id, title, showTitle, image, file).
 * @returns {JSX.Element}
 */
export default function PlayButton({ episode }) {
  // What's loaded, whether it's playing, and how to load a new episode.
  const { currentEpisode, isPlaying, playEpisode } = useAudioPlayer();
  // Is THIS episode the one currently loaded in the player?
  const isCurrent = currentEpisode && currentEpisode.id === episode.id;
  // Show the pause icon only when this episode is loaded AND playing.
  const showPause = isCurrent && isPlaying;

  return (
    <button
      type="button"
      // Highlight the button when it's the active episode.
      className={`${styles.play} ${isCurrent ? styles.current : ""}`}
      onClick={() =>
        // Hand the global player a trimmed payload it needs to play + display.
        playEpisode({
          id: episode.id,
          title: episode.episodeTitle,
          showTitle: episode.showTitle,
          image: episode.seasonImage,
          file: episode.file,
        })
      }
      aria-label={showPause ? "Pause episode" : "Play episode"}
    >
      {showPause ? "⏸" : "▶"}
    </button>
  );
}
