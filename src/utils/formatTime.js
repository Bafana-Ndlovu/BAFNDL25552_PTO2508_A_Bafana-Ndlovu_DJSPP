/**
 * Format a number of seconds as `m:ss` (or `h:mm:ss` for long durations).
 *
 * @param {number} totalSeconds - Time in seconds (NaN/negatives treated as 0).
 * @returns {string} Human-readable timestamp, e.g. "4:07".
 */
export function formatTime(totalSeconds) {
  // Guard against bad input (undefined, NaN, or negative) so the UI never
  // shows "NaN:NaN" — fall back to a clean zero timestamp.
  if (!totalSeconds || Number.isNaN(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }

  // Drop any fractional part; we only display whole seconds.
  const total = Math.floor(totalSeconds);

  // Break the total down into hours, minutes and remaining seconds.
  const hours = Math.floor(total / 3600); // whole hours
  const minutes = Math.floor((total % 3600) / 60); // whole minutes within the hour
  const seconds = total % 60; // leftover seconds within the minute

  // Helper: left-pad a number to two digits ("7" -> "07").
  const pad = (n) => String(n).padStart(2, "0");

  // If there's at least an hour, show h:mm:ss; otherwise the shorter m:ss.
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}
