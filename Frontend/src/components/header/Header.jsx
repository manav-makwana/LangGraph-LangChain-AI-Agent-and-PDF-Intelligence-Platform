import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LuBot,
  LuLogIn,
  LuLogOut,
  LuUserPlus,
  LuMenu,
  LuX,
} from "react-icons/lu";

import "./Header.css";

export default function Header() {
  const navigate = useNavigate();

  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncToken = () => {
      setToken(localStorage.getItem("token"));
    };

    window.addEventListener("storage", syncToken);
    window.addEventListener("auth-change", syncToken);

    return () => {
      window.removeEventListener("storage", syncToken);
      window.removeEventListener("auth-change", syncToken);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-change"));
    setToken(null);
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  const navClass = ({ isActive }) =>
    `header-nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="app-header">
      <div className="header-inner">
        {/* Brand */}
        <Link to="/" className="header-brand" onClick={closeMenu}>
          <span className="header-brand-icon">
            <LuBot size={24} />
          </span>
          <span className="header-brand-text">
            AI <strong>Workspace</strong>
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          className="header-menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <LuX size={23} /> : <LuMenu size={23} />}
        </button>

        {/* Navigation */}
        <nav className={`header-navigation ${menuOpen ? "open" : ""}`}>
          {/* Authentication buttons */}
          <div className="header-auth-actions">
            {token ? (
              <button
                type="button"
                className="header-button logout-button"
                onClick={handleLogout}
              >
                <LuLogOut size={17} />
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="header-button login-button"
                  onClick={closeMenu}
                >
                  <LuLogIn size={17} />
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="header-button signup-button"
                  onClick={closeMenu}
                >
                  <LuUserPlus size={17} />
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
