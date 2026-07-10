// Routing primitives: Routes is the switch, Route maps a path to a component.
import { Routes, Route } from "react-router-dom";
// Persistent site header (brand, favourites link, theme toggle).
import Header from "./components/UI/Header";
// The three page-level views.
import Home from "./pages/Home";
import ShowDetail from "./pages/ShowDetail";
import Favourites from "./pages/Favourites";
// The fixed bottom audio bar (renders only when something is playing).
import GlobalAudioPlayer from "./components/Player/GlobalAudioPlayer";
// Global state providers — each exposes one slice of app state via context.
import { PodcastProvider } from "./context/PodcastContext";
import { ThemeProvider } from "./context/ThemeContext";
import { FavouritesProvider } from "./context/FavouritesContext";
import { ListeningProgressProvider } from "./context/ListeningProgressContext";
import { AudioPlayerProvider } from "./context/AudioPlayerContext";

/**
 * Root component of the PodcastApp.
 *
 * Composes the global context providers (theme, favourites, listening
 * progress, audio player and podcast data) around the router. The provider
 * order matters:
 *  - Theme / Favourites wrap everything so the Header can read them.
 *  - AudioPlayerProvider sits above the Routes so its single <audio> element
 *    keeps playing while the user navigates.
 *
 * @returns {JSX.Element}
 */
export default function App() {
  return (
    // Outermost: theme, so every child (including Header) can read light/dark.
    <ThemeProvider>
      {/* Favourites state — Header shows the live count, pages read the list. */}
      <FavouritesProvider>
        {/* Listening-progress store; the audio player writes into it. */}
        <ListeningProgressProvider>
          {/* Audio player provider owns the single, always-mounted <audio>. */}
          <AudioPlayerProvider>
            {/* Podcast data + search/filter/sort/pagination state. */}
            <PodcastProvider>
              {/* Header is shown on every page. */}
              <Header />

              {/* Route table: the first path that matches renders its element. */}
              <Routes>
                {/* Landing page: carousel + browse grid. */}
                <Route path="/" element={<Home />} />
                {/* Dynamic route: :id is read via useParams in ShowDetail. */}
                <Route path="/show/:id" element={<ShowDetail />} />
                {/* Saved episodes page. */}
                <Route path="/favourites" element={<Favourites />} />
              </Routes>

              {/* Player is a sibling of Routes so it persists across navigation. */}
              <GlobalAudioPlayer />
            </PodcastProvider>
          </AudioPlayerProvider>
        </ListeningProgressProvider>
      </FavouritesProvider>
    </ThemeProvider>
  );
}
