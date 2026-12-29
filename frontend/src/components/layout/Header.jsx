import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../common/ThemeToggle';

const Header = () => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            padding: '4px 10px',
            borderRadius: 12,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--color-success)',
              display: 'inline-block'
            }}
          />
          Secure Network: Online
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
          Logged in as: <strong style={{ color: 'var(--text-primary)' }}>{user?.fullName}</strong>
        </span>
        <ThemeToggle variant="icon" />
      </div>
    </header>
  );
};

export default Header;
