import { useNavigate, useLocation } from 'react-router-dom';
import NotificationMenu from './NotificationMenu';
import UserDropdown from './UserDropdown';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navTabs = [
    { name: "DASHBOARD", path: "/admin/dashboard" },
    { name: "HACKATHONS", path: "/admin/hackathons" },
    { name: "TEAMS", path: "/admin/teams" },
    { name: "SUBMISSIONS", path: "/admin/submissions" },
    { name: "REPORTS", path: "/admin/reports" }
  ];

  return (
    <header className="circle-topbar">
      {/* Back button */}
      <button 
        className="circle-back-btn" 
        onClick={() => navigate(-1)} 
        title="Go Back"
        type="button"
      >
        <span className="circle-back-arrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </span>
        <span className="circle-back-text">Back</span>
      </button>

      {/* Center Tabs */}
      <nav className="circle-top-tabs">
        {navTabs.map((tab) => {
          const isActive = location.pathname === tab.path || (tab.path === '/admin/dashboard' && location.pathname === '/admin');
          return (
            <button
              key={tab.name}
              className={`circle-tab-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(tab.path)}
              type="button"
            >
              {tab.name}
            </button>
          );
        })}
      </nav>

      {/* Right Controls */}
      <div className="circle-topbar-right">
        <NotificationMenu />
        <UserDropdown />
      </div>
    </header>
  );
}
