// Global player state/controls come from context; formatTime renders m:ss.
import { useAudioPlayer } from "../../context/AudioPlayerContext";
import { formatTime } from "../../utils/formatTime";
import styles from "./GlobalAudioPlayer.module.css";

/** Seconds to jump when using the skip-back / skip-forward buttons. */
const SKIP_BACK = 15;
const SKIP_FORWARD = 30;

/**
 * The fixed audio player docked at the bottom of every page.
 *
 * Renders nothing until an episode has been selected. Once active it shows the
 * episode artwork/title, transport controls (skip back, a central play/resume
 * button that toggles to pause, skip forward), a scrubbable progress bar with
 * elapsed/total time, and a volume control.
 *
 * All state comes from {@link AudioPlayerContext}; the underlying <audio>
 * element lives in the provider so playback is uninterrupted across route
 * changes.
 *
 * @returns {JSX.Element|null}
 */
export default function GlobalAudioPlayer() {
  // Pull everything the bar needs to display and control playback.
  const {
    currentEpisode,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    togglePlay,
    seek,
    skip,
    setVolume,
    toggleMute,
  } = useAudioPlayer();

  // Hide the whole bar until the user has chosen something to play.
  if (!currentEpisode) return null;

  // Fraction of the episode elapsed (drives the seek bar fill), 0 if unknown.
  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  // Volume fill %, forced to 0 while muted.
  const volumePercent = (muted ? 0 : volume) * 100;

  return (
    <div className={styles.player} role="region" aria-label="Audio player">
      {/* Left: episode info */}
      <div className={styles.meta}>
        <img
          className={styles.art}
          src={currentEpisode.image}
          alt={currentEpisode.showTitle}
        />
        <div className={styles.text}>
          {/* Episode title + parent show name. */}
          <p className={styles.title}>{currentEpisode.title}</p>
          <p className={styles.show}>{currentEpisode.showTitle}</p>
        </div>
      </div>

      {/* Center: transport controls */}
      <div className={styles.transport}>
        {/* Rewind by SKIP_BACK seconds. */}
        <button
          className={styles.skipBtn}
          onClick={() => skip(-SKIP_BACK)}
          aria-label={`Rewind ${SKIP_BACK} seconds`}
          title={`Rewind ${SKIP_BACK}s`}
        >
          ⏪
        </button>

        {/* Central play/resume/pause button (toggles the audio element). */}
        <button
          className={styles.playBtn}
          onClick={togglePlay}
          // Label reads "Resume" when paused, "Pause" when playing.
          aria-label={isPlaying ? "Pause" : "Resume"}
          title={isPlaying ? "Pause" : "Resume"}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>

        {/* Fast-forward by SKIP_FORWARD seconds. */}
        <button
          className={styles.skipBtn}
          onClick={() => skip(SKIP_FORWARD)}
          aria-label={`Forward ${SKIP_FORWARD} seconds`}
          title={`Forward ${SKIP_FORWARD}s`}
        >
          ⏩
        </button>
      </div>

      {/* Right: progress + volume */}
      <div className={styles.right}>
        {/* Elapsed time. */}
        <span className={styles.time}>{formatTime(currentTime)}</span>
        {/* Scrubbable progress bar; the --progress var fills the track. */}
        <input
          className={styles.seek}
          type="range"
          min="0"
          max={duration || 0}
          step="1"
          value={currentTime}
          // Dragging seeks the audio to the chosen second.
          onChange={(e) => seek(Number(e.target.value))}
          style={{ "--progress": `${progressPercent}%` }}
          aria-label="Seek"
        />
        {/* Total duration. */}
        <span className={styles.time}>{formatTime(duration)}</span>

        <div className={styles.volume}>
          {/* Mute/unmute toggle; icon reflects current state. */}
          <button
            className={styles.volumeBtn}
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            title={muted ? "Unmute" : "Mute"}
          >
            {muted || volume === 0 ? "🔇" : "🔊"}
          </button>
          {/* Volume slider (0–1); shows 0 while muted. */}
          <input
            className={styles.volumeSlider}
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ "--progress": `${volumePercent}%` }}
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}
