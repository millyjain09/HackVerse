import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import "./navbar.css";
import Logo from "../Logo/Logo";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <Logo size={36} />
          <div className="navbar-brand-text">
            <span className="brand-name">HACKVERSE</span>
            <span className="brand-tagline">Hackathon Portal</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <ul className="navbar-links">
          <li>
            <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")} end>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/hackathons" className={({ isActive }) => (isActive ? "active" : "")}>
              Hackathons
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : "")}>
              About Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/resources" className={({ isActive }) => (isActive ? "active" : "")}>
              Resources
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className={({ isActive }) => (isActive ? "active" : "")}>
              Contact
            </NavLink>
          </li>
        </ul>

        {/* Auth CTA Buttons */}
        <div className="navbar-auth">
          <Link to="/login" className="btn-login">
            Login
          </Link>
          <Link to="/signup" className="btn-signup">
            Register
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Mobile Hamburger / Close Button */}
        <button
          className="navbar-mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          type="button"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="navbar-mobile-drawer">
          <ul className="navbar-mobile-links">
            <li>
              <NavLink to="/" onClick={closeMenu} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/hackathons" onClick={closeMenu}>
                Hackathons
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" onClick={closeMenu}>
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink to="/resources" onClick={closeMenu}>
                Resources
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" onClick={closeMenu}>
                Contact
              </NavLink>
            </li>
          </ul>
          <div className="navbar-mobile-auth">
            <Link to="/login" className="btn-login" onClick={closeMenu}>
              Login
            </Link>
            <Link to="/signup" className="btn-signup" onClick={closeMenu}>
              Register
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
