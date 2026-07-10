// StrictMode: a dev-only wrapper that highlights potential problems (e.g. by
// double-invoking effects) — it renders nothing visible itself.
import { StrictMode } from "react";
// createRoot is the React 18/19 entry point for rendering into the DOM.
import { createRoot } from "react-dom/client";
// Global styles + theme tokens (CSS custom properties for light/dark).
import "./index.css";
// The root application component (providers + routes).
import App from "./App.jsx";
// BrowserRouter enables client-side routing using the HTML5 history API.
import { BrowserRouter } from "react-router-dom";

// Find the <div id="root"> in index.html and create a React root on it, then
// render the app tree into it.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Router must wrap App so any component can use routing hooks/links. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
