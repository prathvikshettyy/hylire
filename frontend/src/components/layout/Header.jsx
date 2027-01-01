import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ChevronRight, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/formatters';
import ThemeToggle from '../common/ThemeToggle';
import BrandLogo from '../common/BrandLogo';

const PAGE_CONTEXT = {
  '/': { section: 'Overview', title: 'Dashboard' },
  '/projects': { section: 'Operations', title: 'Projects' },
  '/sites': { section: 'Operations', title: 'Construction Sites' },
  '/tasks': { section: 'Operations', title: 'Tasks' },
  '/calculators': { section: 'Engineering', title: 'Estimator tools' },
  '/documents': { section: 'Engineering', title: 'Document Vault' },
  '/chat': { section: 'Workspace', title: 'Team Collaboration' },
  '/register': { section: 'Account', title: 'Create Account' },
  '/profile': { section: 'Account', title: 'User Profile' }
};

const Header = ({ onOpenMenu, onRequestLogout }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const context = PAGE_CONTEXT[pathname] || { section: 'Workspace', title: 'Hylire' };

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} strokeWidth={2} />
        </button>

        <Link
          to={user?.role === 'worker' ? '/tasks' : '/'}
          className="mobile-header-brand"
        >
          <BrandLogo size="sm" />
          <span className="logo-text mobile-logo-text">Hylire</span>
        </Link>

        <nav className="header-context" aria-label="Breadcrumb">
          <span className="header-context-section">{context.section}</span>
          <ChevronRight size={14} className="header-context-sep" aria-hidden="true" />
          <span className="header-context-title">{context.title}</span>
        </nav>
      </div>

      <div className="header-right">
        <span className="header-status-pill" title="Network status">
          <span className="header-status-dot" />
          <span className="header-status-text-full">Online</span>
          <span className="header-status-text-short">Online</span>
        </span>

        <ThemeToggle variant="icon" />

        {user && (
          <div className="header-account">
            <Link to="/profile" className="header-user-chip" title="Account & Profile">
              <span className="header-user-avatar">
                {getInitials(user.fullName || user.email)}
              </span>
              <span className="header-user-meta">
                <span className="header-user-name">{user.fullName}</span>
                <span className="header-user-role">{user.role}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={onRequestLogout || logout}
              className="header-logout-btn"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={16} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
