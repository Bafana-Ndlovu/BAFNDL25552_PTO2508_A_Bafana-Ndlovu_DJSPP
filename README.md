# 🎙️ PodcastApp — DJS Portfolio Piece (React)

The final phase of the DJS podcast project. Building on the DJS05 app (routing,
detail pages, shared context), this portfolio piece adds a **global audio
player**, **favourites with persistent storage**, a **recommended shows
carousel**, **light/dark theming**, and optional **listening-progress
tracking** — packaged as a polished, deploy-ready React application.

## ✨ Features

### 🔊 Global audio player

- A single `<audio>` element lives in `AudioPlayerContext`, mounted **above**
  the router, so playback continues uninterrupted while navigating between pages.
- Fixed to the bottom of every screen once an episode is playing.
- Play / pause, scrubbable seek bar, and live elapsed / total time.
- Warns the user (`beforeunload`) if they try to reload or close the tab while
  audio is playing.

### ❤️ Favourites

- Favourite / unfavourite any episode with the heart toggle (filled = saved).
- Persisted to `localStorage` (`djspp:favourites`) so they survive sessions.
- A dedicated **Favourites page** that:
  - Shows the associated show, season and episode for each item.
  - Displays the date & time each episode was added.
  - **Groups favourites by show title.**
  - Offers sorting: **A–Z / Z–A by title** and **Newest / Oldest by date added**.

### 🎠 Recommended shows carousel

- Horizontally scrollable carousel on the landing page.
- Each card shows the show's image, title and genre tags.
- Navigate by swipe / trackpad or the prev / next arrows (which **loop** at the ends).
- Clicking a card opens that show's detail page.

### 🌗 Theme toggle

- Light / dark mode toggle in the header (🌙 / ☀️).
- The whole UI is driven by CSS custom properties (`src/index.css`) that switch
  on the `data-theme` attribute, so every view updates smoothly.
- The choice is persisted to `localStorage` (`djspp:theme`) and defaults to the
  operating system's colour-scheme preference.

### 🌟 Listening progress (stretch goal)

- Playback position is saved per episode (throttled) and **resumes** where you
  left off.
- Episodes played to the end are marked **✓ Finished**.
- In-progress episodes show a progress bar on the detail and favourites pages.
- "Reset listening history" button on the Favourites page clears it all.
- Stored in `localStorage` (`djspp:progress`).

### 🚀 Deployment polish

- Custom SVG favicon (`public/favicon.svg`).
- Rich social-preview metadata (Open Graph + Twitter) in `index.html`.
- `vercel.json` rewrites all routes to `index.html` so deep links like
  `/show/10716` work on refresh (SPA fallback).

## 🧱 Tech stack

- **React 19** + **Vite 7**
- **React Router DOM 7** for client-side routing
- **React Context** for global state (podcasts, theme, favourites, audio, progress)
- **CSS Modules** + CSS custom properties for theming
- Native browser **`localStorage`** and **`<audio>`** APIs — no extra libraries

## 📁 Project structure

```
src/
├── api/
│   └── fetchPata.js              # Fetch the show list and a single show
├── components/
│   ├── Carousel/                 # RecommendedCarousel
│   ├── Favourites/               # FavouriteButton (heart toggle)
│   ├── Filters/                  # SearchBar, SortSelect, GenreFilter
│   ├── Player/                   # GlobalAudioPlayer, PlayButton
│   ├── Podcasts/                 # PodcastCard, PodcastGrid, PodcastDetail
│   └── UI/                       # Header, ThemeToggle, Pagination, Loading, Error, GenreTags
├── context/
│   ├── PodcastContext.jsx        # Show data + search/filter/sort/pagination
│   ├── ThemeContext.jsx          # Light/dark theme
│   ├── FavouritesContext.jsx     # Favourites + localStorage
│   ├── AudioPlayerContext.jsx    # Global persistent audio player
│   └── ListeningProgressContext.jsx  # Per-episode progress + history
├── pages/
│   ├── Home.jsx                  # Carousel + controls + grid + pagination
│   ├── ShowDetail.jsx            # Single show + episodes
│   └── Favourites.jsx            # Grouped, sortable favourites
├── utils/                        # formatDate, formatTime
├── data.js                       # Static genre id → title mapping
├── App.jsx                       # Providers + routes + global player
└── main.jsx                      # Entry point (BrowserRouter)
```

## 🛠️ How to run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build
npm run lint      # run ESLint
```

## ☁️ Deployment (Vercel)

1. Push this project to a GitHub repository.
2. In Vercel, **Import** the repo. Framework preset: **Vite**
   (build `npm run build`, output `dist`).
3. Deploy. `vercel.json` already provides the SPA routing fallback so dynamic
   routes work on direct access / refresh.
4. deployed : https://podcastwave.vercel.app/

## 🔌 API

Podcast data comes from the placeholder API:

- List of shows: `https://podcast-api.netlify.app`
- Single show (with seasons + episodes): `https://podcast-api.netlify.app/id/<ID>`

Episode audio uses the API's placeholder file (`placeholder-audio.mp3`).
