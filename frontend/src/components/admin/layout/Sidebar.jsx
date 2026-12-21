import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { MdLogout } from "react-icons/md";
import { Menu, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../../features/auth/authSlice";
import "./Sidebar.css";

export default function Sidebar({ onNavigate }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  const navItems = [
    { title: "DASHBOARD", fullTitle: "Dashboard", route: "/admin/dashboard", icon: "rate" },
    { title: "HACKATHONS", fullTitle: "Hackathons", route: "/admin/hackathons", icon: "overview" },
    { title: "TEAMS", fullTitle: "Teams", route: "/admin/teams", icon: "teams" },
    { title: "JUDGING", fullTitle: "Judges", route: "/admin/judges", icon: "judging" },
    { title: "PROJECTS", fullTitle: "Submissions", route: "/admin/submissions", icon: "submissions" },
    { title: "REPORTS", fullTitle: "Reports", route: "/admin/reports", icon: "reports" },
    { title: "USERS", fullTitle: "Users", route: "/admin/users", icon: "users" },
    { title: "SETTINGS", fullTitle: "Settings", route: "/admin/settings", icon: "settings" }
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="circle-mobile-header" aria-label="Admin Mobile Navigation Bar">
        <div
          className="circle-mobile-header-brand"
          onClick={() => navigate("/admin/dashboard")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate("/admin/dashboard"); }}
        >
          <div className="circle-logo-badge" style={{ width: 34, height: 34 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 18, height: 18 }}>
              <circle cx="12" cy="12" r="3" fill="currentColor"/>
              <circle cx="12" cy="5" r="2" fill="currentColor"/>
              <circle cx="12" cy="19" r="2" fill="currentColor"/>
              <circle cx="5" cy="12" r="2" fill="currentColor"/>
              <circle cx="19" cy="12" r="2" fill="currentColor"/>
            </svg>
          </div>
          <span>HackVerse Admin</span>
        </div>

        <button
          className="circle-mobile-header-btn"
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin navigation menu"
          type="button"
        >
          <Menu size={22} />
        </button>
      </header>

      {/* Backdrop for Mobile Drawer */}
      {mobileOpen && (
        <div
          className="circle-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Close admin sidebar backdrop"
          role="button"
          tabIndex={-1}
        />
      )}

      {/* Desktop Unhide Button */}
      {isCollapsed && (
        <button 
          className="circle-sidebar-unhide-btn"
          onClick={() => setIsCollapsed(false)}
          title="Open Sidebar"
          aria-label="Open Sidebar"
          type="button"
        >
          <Menu size={20} />
        </button>
      )}

      <aside
        className={`circle-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        onClick={(e) => {
          if (e.target.closest('a, button, .circle-sidebar-logo, .circle-user-avatar-wrap')) return;
          setIsCollapsed(true);
          setMobileOpen(false);
        }}
      >
        {/* Header */}
        <div className="circle-sidebar-header">
          <div className="circle-sidebar-logo" onClick={() => navigate("/admin/dashboard")}>
            <div className="circle-logo-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="3" fill="currentColor"/>
                <circle cx="12" cy="5" r="2" fill="currentColor"/>
                <circle cx="12" cy="19" r="2" fill="currentColor"/>
                <circle cx="5" cy="12" r="2" fill="currentColor"/>
                <circle cx="19" cy="12" r="2" fill="currentColor"/>
              </svg>
            </div>
            <span className="circle-logo-text">HackVerse</span>
          </div>

          <button
            className="circle-sidebar-close-btn"
            onClick={() => setMobileOpen(false)}
            title="Close Menu"
            aria-label="Close Menu"
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="circle-sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.route}
              to={item.route}
              onClick={() => {
                setMobileOpen(false);
                if (onNavigate) onNavigate();
              }}
              className={({ isActive }) =>
                `circle-nav-btn ${isActive ? "active" : ""}`
              }
              title={item.fullTitle}
            >
              <div className="circle-icon-box">
                {item.icon === "rate" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 20V10M12 20V4M6 20v-6" />
                  </svg>
                )}
                {item.icon === "overview" && (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                )}
                {item.icon === "teams" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                )}
                {item.icon === "judging" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 13l-7.5 7.5c-.8.8-2 .8-2.8 0s-.8-2 0-2.8L11.2 10.2"/>
                    <path d="M16 11l4-4c.8-.8.8-2 0-2.8s-2-.8-2.8 0L13.2 8.2"/>
                    <path d="M8 8l8 8"/>
                  </svg>
                )}
                {item.icon === "submissions" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="12" y1="18" x2="12" y2="12"/>
                    <line x1="9" y1="15" x2="15" y2="15"/>
                  </svg>
                )}
                {item.icon === "reports" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                )}
                {item.icon === "users" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                )}
                {item.icon === "settings" && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                  </svg>
                )}
              </div>
              <span className="circle-nav-label">{item.title}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Profile & Dedicated Log Out */}
        <div className="circle-sidebar-bottom">
          <div className="circle-user-avatar-wrap" title={user?.fullName || "Admin"}>
            <div className="circle-user-avatar">
              {user?.fullName?.charAt(0) || "A"}
            </div>
            <span className="circle-online-dot"></span>
          </div>
          
          <button 
            className="circle-nav-btn circle-nav-logout" 
            onClick={handleLogout} 
            title="Log Out"
            aria-label="Log Out"
            type="button"
          >
            <div className="circle-icon-box circle-logout-icon-box">
              <MdLogout size={18} />
            </div>
            <span className="circle-nav-label">LOGOUT</span>
          </button>
        </div>
      </aside>
    </>
  );
}
