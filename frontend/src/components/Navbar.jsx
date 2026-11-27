import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import "./Navbar.css";

const navigationItems = [
  { to: "/", label: "Home", end: true },
  { to: "/doctors", label: "Find a doctor" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const PulseHubBrand = () => (
  <Link to="/" className="pulse-nav__brand" aria-label="PulseHub home">
    <span className="pulse-nav__mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path d="M5 21h7l4-9 7 17 4-9h8" />
      </svg>
    </span>
    <span className="pulse-nav__brand-copy">
      <span className="pulse-nav__wordmark">
        Pulse<span>Hub</span>
      </span>
      <span className="pulse-nav__tagline">CARE, CONNECTED</span>
    </span>
  </Link>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4 10h12m-5-5 5 5-5 5" />
  </svg>
);

const Navbar = () => {
  const navigate = useNavigate();
  const { token, setToken, userData } = useContext(AppContext);
  const [showMenu, setShowMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const closeMobileMenu = () => setShowMenu(false);

  const logout = () => {
    setToken(false);
    localStorage.removeItem("token");
    setShowAccountMenu(false);
  };

  const renderNavigationItems = (mobile = false) =>
    navigationItems.map((item, index) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={mobile ? closeMobileMenu : undefined}
        className={({ isActive }) =>
          `pulse-nav__link${isActive ? " is-active" : ""}${mobile ? " pulse-nav__link--mobile" : ""}`
        }
      >
        <span className="pulse-nav__link-index">0{index + 1}</span>
        <span>{item.label}</span>
      </NavLink>
    ));

  return (
    <div className="pulse-nav-shell">
      <header className="pulse-nav">
        <PulseHubBrand />

        <nav className="pulse-nav__links" aria-label="Primary navigation">
          <div className="pulse-nav__dock">{renderNavigationItems()}</div>
          <a
            href="https://prescripto-admin-theta.vercel.app"
            className="pulse-nav__admin"
          >
            Admin portal
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 12 12 4M5 4h7v7" />
            </svg>
          </a>
        </nav>

        <div className="pulse-nav__actions">
          {token && userData ? (
            <div className="pulse-nav__account">
              <button
                type="button"
                className="pulse-nav__account-trigger"
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={showAccountMenu}
                onClick={() => setShowAccountMenu((open) => !open)}
              >
                <img src={userData.image} alt="" />
                <span className="pulse-nav__account-name">
                  {userData.name || "My account"}
                </span>
                <img
                  className="pulse-nav__chevron"
                  src={assets.dropdown_icon}
                  alt=""
                />
              </button>
              {showAccountMenu && (
                <div className="pulse-nav__account-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate("/my-profile");
                      setShowAccountMenu(false);
                    }}
                  >
                    My profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate("/my-appointments");
                      setShowAccountMenu(false);
                    }}
                  >
                    My appointments
                  </button>
                  <button type="button" role="menuitem" onClick={logout}>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="pulse-nav__cta"
              onClick={() => {
                navigate("/login")
                window.scrollTo(0, 0)
              }}
            >
              Create account
              <ArrowIcon />
            </button>
          )}

          <button
            type="button"
            className="pulse-nav__menu-trigger"
            aria-label={showMenu ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={showMenu}
            onClick={() => setShowMenu((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {showMenu && (
        <div className="pulse-nav__mobile-panel">
          <div className="pulse-nav__mobile-head">
            <PulseHubBrand />
            <button
              type="button"
              className="pulse-nav__mobile-close"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
            >
              <span />
              <span />
            </button>
          </div>
          <p className="pulse-nav__mobile-kicker">YOUR NEXT STEP IN CARE</p>
          <nav className="pulse-nav__mobile-links" aria-label="Mobile navigation">
            {renderNavigationItems(true)}
            <a
              href="https://prescripto-admin-theta.vercel.app"
              className="pulse-nav__link pulse-nav__link--mobile"
              onClick={closeMobileMenu}
            >
              <span className="pulse-nav__link-index">↗</span>
              <span>Admin portal</span>
            </a>
          </nav>
          <p className="pulse-nav__mobile-footnote">
            Find care that fits your life.
          </p>
        </div>
      )}
    </div>
  );
};

export default Navbar;
