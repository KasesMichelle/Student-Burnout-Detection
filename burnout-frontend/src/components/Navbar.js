// REPLACES: burnout-frontend/src/components/Navbar.js
// ADDED: Admin link shown only when user.role equals Admin.

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logoutUser, getNotifications } from '../services/api';
import './Navbar.css';

export default function Navbar() {
  const { user, logout }    = useAuth();
  const navigate             = useNavigate();
  const location             = useLocation();
  const [unread, setUnread]  = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    getNotifications()
      .then((data) => {
        const count = (data.notifications || []).filter((n) => n.status === 'Unread').length;
        setUnread(count);
      })
      .catch(() => {});
  }, [user, location.pathname]);

  async function handleLogout() {
    try { await logoutUser(); } catch (_) {}
    logout();
    navigate('/login');
  }

  const nav = [
    { to: '/dashboard',  label: 'Dashboard' },
    { to: '/assessment', label: 'Assessment' },
    { to: '/history',    label: 'History' },
    { to: '/wellness',   label: 'Wellness' },
    { to: '/counsellor', label: 'Counsellor' },
  ];

  if (user?.role === 'Admin') {
    nav.push({ to: '/admin', label: 'Admin' });
  }

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span className="navbar-logo">◎</span>
        <span className="navbar-logo-text">BurnoutWatch</span>
      </Link>

      <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        {nav.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`navbar-link ${location.pathname === to ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="navbar-right">
        <Link to="/notifications" className="navbar-notif" title="Notifications">
          <span className="notif-icon">🔔</span>
          {unread > 0 && <span className="notif-badge">{unread}</span>}
        </Link>

        <div className="navbar-user" onClick={() => setMenuOpen((o) => !o)}>
          <div className="user-avatar">
            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <span className="user-name">{user?.full_name?.split(' ')[0]}</span>
          <span className="user-caret">▾</span>
        </div>

        {menuOpen && (
          <div className="navbar-dropdown">
            <div className="dropdown-info">
              <p className="dropdown-name">{user?.full_name}</p>
              <p className="dropdown-email">{user?.email}</p>
            </div>
            <Link to="/settings" className="dropdown-item" onClick={() => setMenuOpen(false)}>
              Account settings
            </Link>
            <button className="dropdown-item logout" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
