import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  HardHat,
  CheckSquare,
  Calculator,
  FileText,
  MessageSquare,
  User,
  UserPlus,
  LogOut,
  Sparkles,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/formatters';

const Sidebar = ({ isOpen = false, onClose }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const isBuilder = user.role === 'builder' || user.role === 'admin';
  const isWorker = user.role === 'worker';

  const groups = [
    ...(!isWorker
      ? [
          {
            label: 'Overview',
            items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard }]
          },
          {
            label: 'Operations',
            items: [
              { path: '/projects', label: 'Projects', icon: FolderKanban },
              { path: '/sites', label: 'Construction Sites', icon: HardHat },
              { path: '/tasks', label: 'Tasks', icon: CheckSquare }
            ]
          }
        ]
      : [
          {
            label: 'Operations',
            items: [{ path: '/tasks', label: 'Tasks', icon: CheckSquare }]
          }
        ]),
    {
      label: 'Engineering',
      items: [
        { path: '/calculators', label: 'Estimator tools', icon: Calculator },
        { path: '/documents', label: 'Document Vault', icon: FileText }
      ]
    },
    {
      label: 'Workspace',
      items: [
        { path: '/chat', label: 'Team Collaboration', icon: MessageSquare },
        ...(!isWorker ? [{ path: '/showcase', label: 'Showcase View', icon: Sparkles }] : [])
      ]
    },
    {
      label: 'Account',
      items: [
        ...(isBuilder ? [{ path: '/register', label: 'Create Account', icon: UserPlus }] : []),
        { path: '/profile', label: 'User Profile', icon: User }
      ]
    }
  ];

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
      <div className="sidebar-header">
        <Link
          to={isWorker ? '/tasks' : '/'}
          className="sidebar-logo"
          onClick={handleLinkClick}
        >
          <div className="logo-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
              style={{ width: 17, height: 17 }}
              aria-hidden="true"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="logo-brand">
            <span className="logo-text">Hylire</span>
            <span className="logo-subtitle">Construction Suite</span>
          </div>
        </Link>

        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={18} strokeWidth={2} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {groups.map((group) => (
          <div key={group.label} className="nav-group">
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  onClick={handleLinkClick}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={17} strokeWidth={1.75} className="nav-item-icon" />
                  <span className="nav-item-label">{link.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile-summary">
          <Link
            to="/profile"
            onClick={handleLinkClick}
            className="user-profile-link"
            title="View profile"
          >
            <div className="user-avatar">
              {getInitials(user.fullName || user.email)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.fullName}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="btn-logout"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
