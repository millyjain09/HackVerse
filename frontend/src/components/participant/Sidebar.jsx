import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard, Compass, Users, FolderKanban,
  Target, Award, User, LogOut, Menu, X
} from 'lucide-react';
import { logout } from '../../features/auth/authSlice';

const ParticipantSidebar = ({ children }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { title: "DASHBOARD", name: 'Dashboard', path: '/participant/dashboard', icon: LayoutDashboard },
    { title: "EXPLORE", name: 'Explorer', path: '/participant/explorer', icon: Compass },
    { title: "TEAMS", name: 'My Team', path: '/participant/team', icon: Users },
    { title: "PROJECTS", name: 'Submissions', path: '/participant/submissions', icon: FolderKanban },
    { title: "TRACKER", name: 'Tracker', path: '/participant/tracker', icon: Target },
    { title: "AWARDS", name: 'Certificates', path: '/participant/certificates', icon: Award },
    { title: "PROFILE", name: 'Profile', path: '/participant/profile', icon: User },
  ];

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const displayName = user?.fullName || user?.name || 'Developer';

  return (
    <div className="circle-app-wrapper">
      <div className="circle-outer-shell">

        {/* Mobile Header Bar — Visible only on mobile (< 768px) */}
        <header className="circle-mobile-header" aria-label="Mobile Navigation Bar">
          <div
            className="circle-mobile-header-brand"
            onClick={() => navigate('/participant/dashboard')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter') navigate('/participant/dashboard'); }}
          >
            <div className="circle-logo-badge" style={{ width: 34, height: 34 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 18, height: 18 }}>
                <circle cx="12" cy="12" r="3" fill="currentColor" />
                <circle cx="12" cy="5" r="2" fill="currentColor" />
                <circle cx="12" cy="19" r="2" fill="currentColor" />
                <circle cx="5" cy="12" r="2" fill="currentColor" />
                <circle cx="19" cy="12" r="2" fill="currentColor" />
              </svg>
            </div>
            <span>HackVerse</span>
          </div>

          <button
            className="circle-mobile-header-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            type="button"
          >
            <Menu size={22} />
          </button>
        </header>

        {/* Backdrop for Mobile Off-Canvas Drawer */}
        {mobileOpen && (
          <div
            className="circle-sidebar-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar backdrop"
            role="button"
            tabIndex={-1}
          />
        )}

        {/* Desktop Unhide Button when collapsed */}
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

        {/* Sticky Deep Navy Sidebar & Mobile Drawer */}
        <aside
          className={`circle-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
          aria-label="Participant navigation"
          onClick={(e) => {
            if (e.target.closest('a, button, .circle-sidebar-logo, .circle-user-avatar-wrap')) return;
            setIsCollapsed(true);
            setMobileOpen(false);
          }}
        >
          <div className="circle-sidebar-header">
            <div className="circle-sidebar-logo" onClick={() => navigate('/participant/dashboard')} title="HackVerse">
              <div className="circle-logo-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                  <circle cx="12" cy="5" r="2" fill="currentColor" />
                  <circle cx="12" cy="19" r="2" fill="currentColor" />
                  <circle cx="5" cy="12" r="2" fill="currentColor" />
                  <circle cx="19" cy="12" r="2" fill="currentColor" />
                </svg>
              </div>
              <span className="circle-logo-text">HackVerse</span>
            </div>

            {/* Mobile close button ('X') */}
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

          <nav className="circle-sidebar-nav" aria-label="Main Menu">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `circle-nav-btn ${isActive ? "active" : ""}`}
                  title={item.name}
                  onClick={() => setMobileOpen(false)}
                >
                  <div className="circle-icon-box">
                    <Icon size={18} strokeWidth={2.2} />
                  </div>
                  <span className="circle-nav-label">{item.title}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="circle-sidebar-bottom">
            <div className="circle-user-avatar-wrap" onClick={() => navigate('/participant/profile')} title={displayName}>
              <div className="circle-user-avatar">
                {displayName.charAt(0).toUpperCase()}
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
                <LogOut size={17} strokeWidth={2.2} />
              </div>
              <span className="circle-nav-label">LOGOUT</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="circle-main-column">
          <main className="circle-floating-panel">
            {children}
          </main>
        </div>

      </div>
    </div>
  );
};

export default ParticipantSidebar;
