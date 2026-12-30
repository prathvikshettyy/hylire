import React from 'react';
import { Sun, Moon, Coffee } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

const NEXT_THEME_LABEL = {
  dark: 'Cream',
  cream: 'Light',
  light: 'Dark'
};

const CURRENT_THEME_LABEL = {
  dark: 'Dark',
  cream: 'Cream',
  light: 'Light'
};

const ThemeToggle = ({ variant = 'icon', className = '' }) => {
  const { theme, toggleTheme, setTheme } = useTheme();
  const nextLabel = NEXT_THEME_LABEL[theme] || 'Light';
  const currentLabel = CURRENT_THEME_LABEL[theme] || 'Dark';

  const renderIcon = (size = 18) => {
    if (theme === 'light') {
      return <Sun size={size} className="theme-icon sun-spin" aria-hidden="true" />;
    }
    if (theme === 'cream') {
      return <Coffee size={size} className="theme-icon" style={{ color: 'var(--primary-color)' }} aria-hidden="true" />;
    }
    return <Moon size={size} className="theme-icon moon-tilt" aria-hidden="true" />;
  };

  if (variant === 'segmented') {
    return (
      <div className={`theme-segmented-control ${className}`} role="radiogroup" aria-label="Select theme">
        {[
          { id: 'dark', label: 'Dark', Icon: Moon },
          { id: 'cream', label: 'Cream', Icon: Coffee },
          { id: 'light', label: 'Light', Icon: Sun }
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme === id}
            onClick={() => setTheme(id)}
            className={`theme-segment-btn ${theme === id ? 'active' : ''}`}
            title={`Switch to ${label} Theme`}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        className={`btn-theme-full ${className}`}
        title={`Theme: ${currentLabel}. Click to switch to ${nextLabel}.`}
        aria-label={`Current theme ${currentLabel}. Switch to ${nextLabel} theme`}
      >
        <div className="theme-icon-box">{renderIcon(16)}</div>
        <span>{currentLabel} Theme</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`btn-theme-toggle ${className}`}
      title={`Theme: ${currentLabel}. Click to switch to ${nextLabel}.`}
      aria-label={`Current theme ${currentLabel}. Switch to ${nextLabel} theme`}
    >
      <div className="theme-toggle-inner">{renderIcon(17)}</div>
    </button>
  );
};

export default ThemeToggle;
