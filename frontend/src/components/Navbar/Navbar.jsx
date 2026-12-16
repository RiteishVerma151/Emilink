
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import {
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiLink,
  FiCode,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/axios";
import toast from "react-hot-toast";
import styles from "./Navbar.module.css";

export const Navbar = () => {
  const { user, setUser, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await api.post("/auth/logout");
      setUser(null);
      setMenuOpen(false);
      toast.success("Logged out successfully");
      navigate("/auth");
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.navbar}>
      <div className={styles.navContainer}>
        <div className={styles.leftSection}>
          <Link
            to={isAuthenticated ? "/dashboard" : "/"}
            className={styles.logo}
            onClick={closeMenu}
          >
            <span className={styles.logoIcon}>E</span>
            <span className={styles.logoText}>Emilink</span>
          </Link>

          {isAuthenticated && (
            <nav
              className={`${styles.navLinks} ${
                menuOpen ? styles.navLinksOpen : ""
              }`}
            >
              <NavLink
                to="/dashboard"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.activeLink : ""}`
                }
              >
                <FiGrid />
                Dashboard
              </NavLink>

              <NavLink
                to="/link/create"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.activeLink : ""}`
                }
              >
                <FiLink />
                Create Link
              </NavLink>

              <NavLink
                to="/api/docs"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.activeLink : ""}`
                }
              >
                <FiCode />
                API Docs
              </NavLink>
            </nav>
          )}
        </div>

        <div className={styles.rightSection}>
          {isAuthenticated ? (
            <>
              <div className={styles.userInfo}>
                <div className={styles.avatar}>
                  {user?.username?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <span className={styles.username}>
                  {user?.username || "User"}
                </span>
              </div>

              <button
                className={styles.logoutButton}
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <FiLogOut />
                <span>{loggingOut ? "Logging out..." : "Logout"}</span>
              </button>
            </>
          ) : (
            <div className={styles.authActions}>
              <Link to="/auth" className={styles.loginButton}>
                Login
              </Link>
            </div>
          )}

          {isAuthenticated && (
            <button
              className={styles.menuButton}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <FiX /> : <FiMenu />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
