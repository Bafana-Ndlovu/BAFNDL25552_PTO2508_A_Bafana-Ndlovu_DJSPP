import { useState } from "react";
// Router hook for the "← Back" button.
import { useNavigate } from "react-router-dom";
import styles from "./PodcastDetail.module.css";
import { formatDate } from "../../utils/formatDate";
import GenreTags from "../UI/GenreTags";
// Per-episode controls: play (global player) and favourite (heart).
import PlayButton from "../Player/PlayButton";
import FavouriteButton from "../Favourites/FavouriteButton";
// Builds the stable episode id shared by favourites + progress.
import { makeEpisodeId } from "../../context/FavouritesContext";
// Read saved listening progress to render the per-episode progress bar.
import { useListeningProgress } from "../../context/ListeningProgressContext";

/**
 * Detailed view of a single podcast: header metadata, season selector, and the
 * list of episodes for the selected season. Each episode row exposes a play
 * button (wired to the global audio player), a favourite toggle, and a
 * listening-progress indicator.
 *
 * @param {Object} props
 * @param {Object} props.podcast - Full show object from the single-show API.
 * @param {number[]} [props.genres] - Genre IDs for this show (from nav state).
 * @returns {JSX.Element}
 */
export default function PodcastDetail({ podcast, genres }) {
  // Which season is currently shown (index into podcast.seasons).
  const [selectedSeasonIndex, setSelectedSeasonIndex] = useState(0);
  // The season object for the selected index.
  const season = podcast.seasons[selectedSeasonIndex];
  const navigate = useNavigate();
  // Helper to look up saved progress for an episode id.
  const { getProgress } = useListeningProgress();

  // Prefer the API's season number; fall back to index+1 if it's missing.
  const seasonNumber = season.season ?? selectedSeasonIndex + 1;

  return (
    <div className={styles.container}>
      {/* Back Button: navigate(-1) goes to the previous history entry. */}
      <button className={styles.backButton} onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Header */}
      <div className={styles.header}>
        {/* Show cover art. */}
        <img src={podcast.image} alt="Podcast Cover" className={styles.cover} />
        <div>
          {/* Title + description. */}
          <h1 className={styles.title}>{podcast.title}</h1>
          <p className={styles.description}>{podcast.description}</p>

          <div className={styles.metaInfo}>
            <div className={styles.seasonInfo}>
              {/* Genre tags (ids came from router state). */}
              <div>
                <p>Genres</p>
                <GenreTags genres={genres} />
              </div>

              {/* Last-updated date. */}
              <div>
                <p>Last Updated:</p>
                <strong>{formatDate(podcast.updated)}</strong>
              </div>

              {/* Season count. */}
              <div>
                <p>Total Seasons:</p>
                <strong>{podcast.seasons.length} Seasons</strong>
              </div>

              {/* Episode count summed across all seasons. */}
              <div>
                <p>Total Episodes:</p>
                <strong>
                  {podcast.seasons.reduce(
                    (acc, s) => acc + s.episodes.length,
                    0
                  )}{" "}
                  Episodes
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Season Details */}
      <div className={styles.seasonDetails}>
        <div className={styles.seasonIntro}>
          <div className={styles.left}>
            {/* Season cover + summary. */}
            <img className={styles.seasonCover} src={season.image} />
            <div>
              <h3>
                Season {selectedSeasonIndex + 1}: {season.title}
              </h3>
              <p>{season.description}</p>
              <p className={styles.releaseInfo}>
                {season.episodes.length} Episodes
              </p>
            </div>
          </div>
          {/* Season picker: switching updates selectedSeasonIndex. */}
          <select
            value={selectedSeasonIndex}
            onChange={(e) => setSelectedSeasonIndex(Number(e.target.value))}
            className={styles.dropdown}
          >
            {podcast.seasons.map((s, i) => (
              <option key={i} value={i}>
                Season {i + 1}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.episodeList}>
          {/* Render each episode in the selected season. */}
          {season.episodes.map((ep, index) => {
            // Episode number from the API, or 1-based index as a fallback.
            const episodeNumber = ep.episode ?? index + 1;
            // Normalised episode object consumed by Play/Favourite buttons
            // and used to look up progress. Its `id` is stable across sessions.
            const episode = {
              id: makeEpisodeId(podcast.id, seasonNumber, episodeNumber),
              showId: String(podcast.id),
              showTitle: podcast.title,
              seasonNumber,
              seasonTitle: season.title,
              seasonImage: season.image,
              episodeNumber,
              episodeTitle: ep.title,
              file: ep.file,
            };
            // Any saved listening progress for this episode.
            const progress = getProgress(episode.id);
            // Convert saved position/duration into a 0–100 percentage.
            const percent =
              progress && progress.duration
                ? Math.min(100, (progress.position / progress.duration) * 100)
                : 0;

            return (
              <div key={index} className={styles.episodeCard}>
                {/* Episode thumbnail (reuses the season image). */}
                <img
                  className={styles.episodeCover}
                  src={season.image}
                  alt=""
                />
                <div className={styles.episodeInfo}>
                  <p className={styles.episodeTitle}>
                    Episode {episodeNumber}: {ep.title}
                  </p>
                  <p className={styles.episodeDesc}>{ep.description}</p>

                  {/* Progress row: only shown once there's some progress or
                      the episode has been finished. */}
                  {(percent > 0 || (progress && progress.finished)) && (
                    <div className={styles.progressRow}>
                      <div className={styles.progressTrack}>
                        {/* Filled portion: 100% when finished, else % played. */}
                        <div
                          className={styles.progressFill}
                          style={{
                            width: progress?.finished ? "100%" : `${percent}%`,
                          }}
                        />
                      </div>
                      <span className={styles.progressLabel}>
                        {/* Label reflects finished vs in-progress state. */}
                        {progress?.finished
                          ? "✓ Finished"
                          : `${Math.round(percent)}% played`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right-hand controls: play into the global player + favourite. */}
                <div className={styles.episodeActions}>
                  <PlayButton episode={episode} />
                  <FavouriteButton episode={episode} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
