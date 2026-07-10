/**
 * @function fetchPodcasts
 * Asynchronously fetches podcast data from the remote API and updates state accordingly.
 * Handles loading, error, and successful data response via provided state setters.
 *
 * @param {Function} setPodcasts - State setter function to update the podcasts array.
 * @param {Function} setError - State setter function to update the error message (string).
 * @param {Function} setLoading - State setter function to toggle the loading state (boolean).
 *
 * @returns {Promise<void>} A promise that resolves when the fetch process completes.
 *
 **/
export async function fetchPodcasts(setPodcasts, setError, setLoading) {
  try {
    // Request the full list of shows (previews) from the podcast API.
    const res = await fetch("https://podcast-api.netlify.app");

    // A non-2xx HTTP status isn't thrown automatically by fetch, so check
    // `res.ok` ourselves and throw with the status code if it failed.
    if (!res.ok) throw new Error(`${res.status}`);

    // Parse the JSON body into a usable array of podcast objects.
    const data = await res.json();

    // Push the data up into React state via the provided setter.
    setPodcasts(data);
  } catch (err) {
    // Log for debugging, then surface a user-facing error message via state.
    console.error("Failed to fetch podcasts:", err);
    setError(err.message);
  } finally {
    // Whether we succeeded or failed, we're no longer loading.
    setLoading(false);
  }
}

/**
 * @function fetchSinglePodcast
 * Fetches the full data for one show (including seasons and episodes) by id.
 *
 * @param {string} id - The show's unique id.
 * @param {Function} setPodcast - Setter for the fetched show object.
 * @param {Function} setError - Setter for an error message string.
 * @param {Function} setLoading - Setter for the loading boolean.
 * @returns {Promise<void>}
 */
export async function fetchSinglePodcast(id, setPodcast, setError, setLoading) {
  try {
    // Request a single show by id; this endpoint returns the full seasons +
    // episodes tree (the list endpoint above only returns previews).
    const res = await fetch(`https://podcast-api.netlify.app/id/${id}`);

    // Throw on any non-2xx response so it lands in the catch block.
    if (!res.ok) throw new Error(`${res.status}`);

    // Parse and store the full show object.
    const data = await res.json();
    setPodcast(data);
  } catch (err) {
    // Log and expose the failure to the UI.
    console.error("Failed to fetch podcasts:", err);
    setError(err.message);
  } finally {
    // Always clear the loading flag once the request settles.
    setLoading(false);
  }
}
