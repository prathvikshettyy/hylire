import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  HardHat,
  CheckSquare,
  Calculator,
  FileText,
  MessageSquare,
  User
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const MobileBottomNav = () => {
  const { user } = useAuth();
  if (!user) return null;

  const isWorker = user.role === 'worker';

  const items = isWorker
    ? [
        { path: '/tasks', label: 'Tasks', icon: CheckSquare },
        { path: '/calculators', label: 'Estimate', icon: Calculator },
        { path: '/documents', label: 'Docs', icon: FileText },
        { path: '/chat', label: 'Chat', icon: MessageSquare },
        { path: '/profile', label: 'Profile', icon: User }
      ]
    : [
        { path: '/', label: 'Home', icon: LayoutDashboard },
        { path: '/projects', label: 'Projects', icon: FolderKanban },
        { path: '/sites', label: 'Sites', icon: HardHat },
        { path: '/tasks', label: 'Tasks', icon: CheckSquare },
        { path: '/chat', label: 'Chat', icon: MessageSquare }
      ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `mobile-bottom-nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={19} strokeWidth={1.85} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
