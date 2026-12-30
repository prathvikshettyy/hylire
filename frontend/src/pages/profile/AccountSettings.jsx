import React from 'react';
import { Palette, Moon, Sun, Coffee, Shield } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { getInitials } from '../../utils/formatters';

const THEME_OPTIONS = [
  {
    id: 'dark',
    label: 'Dark',
    subtitle: 'Carbon Obsidian',
    desc: 'Near-neutral obsidian glass with hairline luminance borders and restrained cobalt accents.',
    icon: Moon,
    swatches: ['#09090b', '#111114', '#2563eb']
  },
  {
    id: 'light',
    label: 'Light',
    subtitle: 'Architectural White',
    desc: 'Crisp cool-white daytime workspace accented with executive cobalt blue.',
    icon: Sun,
    swatches: ['#f4f6f9', '#ffffff', '#1d4ed8']
  },
  {
    id: 'cream',
    label: 'Cream',
    subtitle: 'Limestone & Navy',
    desc: 'Warm architectural limestone tones grounded with deep slate navy.',
    icon: Coffee,
    swatches: ['#f5f3ee', '#ffffff', '#1e3a5f']
  }
];

const AccountSettings = ({ user }) => {
  const { theme, setTheme } = useTheme();

  return (
    <>
      {/* Identity Summary Card */}
      <section className="usr-panel" aria-label="Account identity">
        <div className="prof-identity">
          <span className="usr-avatar usr-avatar-lg" aria-hidden="true">
            {getInitials(user.fullName || user.email)}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-2xl)',
                fontWeight: 'var(--weight-bold)',
                color: 'var(--text-primary)',
                margin: 0
              }}
            >
              {user.fullName}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: '0 0 6px 0' }}>
              {user.email}
            </p>
            <span className="dash-pill is-copper" style={{ alignSelf: 'flex-start' }}>
              <Shield size={12} strokeWidth={2} aria-hidden="true" />
              <span>{user.role}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Theme Appearance Preferences */}
      <section className="usr-panel" aria-label="Interface appearance">
        <div className="est-panel-head">
          <h3 className="est-panel-title">
            <Palette size={17} strokeWidth={1.85} aria-hidden="true" />
            <span>Interface Appearance</span>
          </h3>
          <span className="dash-pill is-info" style={{ textTransform: 'capitalize' }}>
            {theme} active
          </span>
        </div>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
          Choose your preferred interface theme. Your selection is saved automatically for future visits.
        </p>

        <div className="prof-theme-grid" role="radiogroup" aria-label="Select interface theme">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(opt.id)}
                className={`prof-theme-card ${active ? 'is-active' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Icon
                      size={16}
                      strokeWidth={1.85}
                      style={{ color: active ? 'var(--primary-color)' : 'var(--text-secondary)' }}
                      aria-hidden="true"
                    />
                    <span style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>
                      {opt.label}
                    </span>
                  </div>
                  {active && <span className="dash-pill is-copper">Active</span>}
                </div>

                <div className="prof-theme-swatch" aria-hidden="true">
                  {opt.swatches.map((hex) => (
                    <span key={hex} style={{ background: hex }} />
                  ))}
                  <span style={{ width: 'auto', border: 'none', background: 'none', fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                    {opt.subtitle}
                  </span>
                </div>

                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default AccountSettings;
