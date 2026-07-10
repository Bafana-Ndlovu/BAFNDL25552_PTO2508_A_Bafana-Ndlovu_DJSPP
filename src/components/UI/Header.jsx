// Scoped styles for the header.
import styles from "./Header.module.css";
// Link = plain navigation; NavLink = knows when its route is active.
import { Link, NavLink } from "react-router-dom";
// The light/dark toggle button.
import ThemeToggle from "./ThemeToggle";
// Hook to read the favourites list (for the count badge).
import { useFavourites } from "../../context/FavouritesContext";

/**
 * Global site header shown on every page.
 *
 * - Brand link back to the home page.
 * - Navigation with a Favourites link that shows a live count badge.
 * - Theme toggle for switching between light and dark mode.
 *
 * @returns {JSX.Element}
 */
export default function Header() {
  // Pull the favourites array so we can show how many are saved.
  const { favourites } = useFavourites();

  return (
    <header className={styles.appHeader}>
      {/* Brand: clicking it returns to the landing page. */}
      <h1 className={styles.brand}>
        <Link to="/">🎙️ PodcastApp</Link>
      </h1>

      <nav className={styles.nav}>
        {/* NavLink applies the `active` class when we're on /favourites. */}
        <NavLink
          to="/favourites"
          className={({ isActive }) =>
            isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
          }
        >
          ❤️ Favourites
          {/* Only render the badge when there's at least one favourite. */}
          {favourites.length > 0 && (
            <span className={styles.badge}>{favourites.length}</span>
          )}
        </NavLink>
        {/* Light/dark switch. */}
        <ThemeToggle />
      </nav>
    </header>
  );
}
