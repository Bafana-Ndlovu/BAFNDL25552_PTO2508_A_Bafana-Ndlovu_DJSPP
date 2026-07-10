import React from "react";
// The static id -> genre-object lookup table.
import { genres as genreMap } from "../../data";
import styles from "./GenreTags.module.css";

/**
 * GenreTags component.
 *
 * Displays a list of genre tags based on an array of genre IDs.
 * It maps each ID to its corresponding title using the local genre dataset.
 * Unrecognized IDs are labeled as "Unknown".
 *
 * @param {Object} props
 * @param {number[]} props.genres - An array of genre IDs to display as tags.
 *
 * @returns {JSX.Element} A styled list of genre tags.
 */
export default function GenreTags({ genres }) {
  // Turn each numeric id into a rendered <span> tag.
  const genreSpans = genres.map((id) => {
    // Find the matching genre object in the static data.
    const match = genreMap.find((genre) => genre.id === id);
    return (
      <span key={id} className={styles.tag}>
        {/* Show the title if found; otherwise flag the unknown id. */}
        {match ? match.title : `Unknown (${id})`}
      </span>
    );
  });

  // Wrap all the tag spans in a container.
  return <div className={styles.tags}>{genreSpans}</div>;
}
