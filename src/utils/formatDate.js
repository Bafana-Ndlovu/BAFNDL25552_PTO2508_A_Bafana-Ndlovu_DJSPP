/**
 * @function formatDate
 * Converts an ISO date string into a human-readable, localized date string.
 * Example output: "July 7, 2025".
 *
 * @param {string} isoString - A valid ISO 8601 date string (e.g., "2025-07-07T12:34:56Z").
 * @returns {string} Formatted date string in the user's local language and format.
 **/
export function formatDate(isoString) {
  // Turn the raw ISO string into a JavaScript Date object we can format.
  const date = new Date(isoString);

  // Use the browser's locale (first arg `undefined`) and ask for a long,
  // readable format: full year, full month name, and numeric day.
  return date.toLocaleDateString(undefined, {
    year: "numeric", // e.g. "2025"
    month: "long", // e.g. "July"
    day: "numeric", // e.g. "7"
  });
}
