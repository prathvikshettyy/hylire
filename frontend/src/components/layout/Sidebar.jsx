import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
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
  X,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/formatters';

const Sidebar = ({ isOpen = false, collapsed = false, onToggleCollapse, onClose, onRequestLogout }) => {
  const { user, logout } = useAuth();
  const [tooltip, setTooltip] = useState(null);

  const hideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  const showTooltip = useCallback(
    (e, label, sublabel = '') => {
      if (typeof window === 'undefined' || window.innerWidth <= 768) return;
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltip({
        label,
        sublabel,
        top: rect.top + rect.height / 2,
        left: (collapsed ? 64 : rect.right) + 12
      });
    },
    [collapsed]
  );

  useEffect(() => {
    hideTooltip();
  }, [collapsed, hideTooltip]);

  useEffect(() => {
    if (!tooltip) return undefined;
    window.addEventListener('scroll', hideTooltip, true);
    window.addEventListener('resize', hideTooltip);
    return () => {
      window.removeEventListener('scroll', hideTooltip, true);
      window.removeEventListener('resize', hideTooltip);
    };
  }, [tooltip, hideTooltip]);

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
      items: [{ path: '/chat', label: 'Team Collaboration', icon: MessageSquare }]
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
    hideTooltip();
    if (onClose) onClose();
  };

  const tooltipPortal =
    tooltip && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="sidebar-tooltip"
            role="tooltip"
            style={{ top: tooltip.top, left: tooltip.left }}
          >
            <span className="sidebar-tooltip-label">{tooltip.label}</span>
            {tooltip.sublabel && (
              <span className="sidebar-tooltip-sub">{tooltip.sublabel}</span>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <>
    <aside
      className={`sidebar ${isOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
      aria-label="Main navigation"
    >
      <div className="sidebar-header">
        <div className="sidebar-logo-slot">
          {collapsed && onToggleCollapse ? (
            <button
              type="button"
              className="sidebar-rail-expand-btn"
              onClick={() => {
                hideTooltip();
                onToggleCollapse();
              }}
              onMouseEnter={(e) => showTooltip(e, 'Open sidebar')}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(e, 'Open sidebar')}
              onBlur={hideTooltip}
              aria-label="Open sidebar"
              aria-expanded={false}
            >
              <span className="rail-logo-mark logo-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  style={{ width: 17, height: 17 }}
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </span>
              <span className="rail-expand-icon" aria-hidden="true">
                <PanelLeftOpen size={18} strokeWidth={1.85} />
              </span>
            </button>
          ) : (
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
          )}
        </div>

        {onToggleCollapse && (
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => {
              hideTooltip();
              onToggleCollapse();
            }}
            onMouseEnter={(e) => !collapsed && showTooltip(e, 'Close sidebar')}
            onMouseLeave={hideTooltip}
            onFocus={(e) => !collapsed && showTooltip(e, 'Close sidebar')}
            onBlur={hideTooltip}
            aria-label="Close sidebar"
            aria-expanded={!collapsed}
            tabIndex={collapsed ? -1 : 0}
          >
            <PanelLeftClose size={18} strokeWidth={1.85} />
          </button>
        )}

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
                  onMouseEnter={(e) => collapsed && showTooltip(e, link.label)}
                  onMouseLeave={hideTooltip}
                  onFocus={(e) => collapsed && showTooltip(e, link.label)}
                  onBlur={hideTooltip}
                  aria-label={link.label}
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
            onMouseEnter={(e) => collapsed && showTooltip(e, user.fullName || user.email, user.role)}
            onMouseLeave={hideTooltip}
            onFocus={(e) => collapsed && showTooltip(e, user.fullName || user.email, user.role)}
            onBlur={hideTooltip}
            className="user-profile-link"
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
            onClick={onRequestLogout || logout}
            className="btn-logout"
            tabIndex={collapsed ? -1 : 0}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
    {tooltipPortal}
    </>
  );
};

export default Sidebar;
