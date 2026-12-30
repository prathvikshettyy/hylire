import React from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../common/ThemeToggle';

const Header = ({ onOpenMenu }) => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="mobile-header-brand">
          <div className="logo-icon logo-icon-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}>
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="logo-text mobile-logo-text">Hylire</span>
        </div>

        <span className="header-status-pill">
          <span className="header-status-dot" />
          <span className="header-status-text-full">Secure Network: Online</span>
          <span className="header-status-text-short">Online</span>
        </span>
      </div>

      <div className="header-right">
        <span className="header-user-text">
          Logged in as: <strong style={{ color: 'var(--text-primary)' }}>{user?.fullName}</strong>
        </span>
        <ThemeToggle variant="icon" />
      </div>
    </header>
  );
};

export default Header;
