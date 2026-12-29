import React from 'react';
import { Palette, Moon, Sun, Shield } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const AccountSettings = ({ user }) => {
  const { setTheme, isDark } = useTheme();

  return (
    <>
      {/* User Card Info */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24, padding: 32 }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            fontWeight: 800,
            boxShadow: '0 4px 16px var(--primary-glow)',
            flexShrink: 0
          }}
        >
          {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
        </div>
        <div>
          <h2
            style={{
              fontSize: '1.45rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--text-primary)'
            }}
          >
            {user.fullName}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 8 }}>{user.email}</p>
          <span className="badge badge-info" style={{ display: 'inline-flex', gap: 6, padding: '6px 12px' }}>
            <Shield size={12} />
            <span>Role: {user.role}</span>
          </span>
        </div>
      </div>

      {/* Theme & Appearance Settings */}
      <div className="card">
        <h3 className="card-title" style={{ color: 'var(--primary-color)' }}>
          <Palette size={18} /> Appearance & Theme Mode
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          Choose your preferred interface theme. Your choice is automatically saved and synchronized across all sessions.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {/* Dark Mode Card */}
          <div
            onClick={() => setTheme('dark')}
            style={{
              padding: '20px',
              borderRadius: '14px',
              border: isDark ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: isDark ? 'var(--primary-glow)' : 'var(--bg-subtle)',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: '#0b0e17',
                    color: '#818cf8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Moon size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Dark Theme</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Deep Charcoal & Indigo</span>
                </div>
              </div>
              {isDark && (
                <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                  Active
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              Sleek dark interface designed for low-light environments and long engineering work sessions.
            </p>
          </div>

          {/* Light Mode Card */}
          <div
            onClick={() => setTheme('light')}
            style={{
              padding: '20px',
              borderRadius: '14px',
              border: !isDark ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: !isDark ? 'var(--primary-glow)' : 'var(--bg-subtle)',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: '#ffffff',
                    color: '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                >
                  <Sun size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>Light Theme</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Crisp Clean & Vibrant</span>
                </div>
              </div>
              {!isDark && (
                <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                  Active
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              High-contrast, crystal-clear daytime layout tailored for bright site inspections and readability.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountSettings;
