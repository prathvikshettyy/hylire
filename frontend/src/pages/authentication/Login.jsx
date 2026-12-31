import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { DEMO_LOGINS } from '../../utils/constants';
import ThemeToggle from '../../components/common/ThemeToggle';
import { openCookieSettings } from '../../components/common/CookieConsent';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const spotlightRef = useRef(null);
  const rafRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    const el = spotlightRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = window.requestAnimationFrame(() => {
      el.style.setProperty('--ambient-x', `${clientX}px`);
      el.style.setProperty('--ambient-y', `${clientY}px`);
      rafRef.current = null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'worker' ? '/tasks' : '/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      const activeRole =
        result.user?.role || JSON.parse(localStorage.getItem('hylire_user') || '{}')?.role;
      navigate(activeRole === 'worker' ? '/tasks' : '/');
    } else {
      setError(result.error || 'Sign in failed. Please check your credentials.');
    }
  };

  const handleQuickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="auth-page" onPointerMove={handlePointerMove}>
      <div className="ambient-canvas" aria-hidden="true">
        <span className="ambient-orb ambient-orb-1" />
        <span className="ambient-orb ambient-orb-2" />
        <span className="ambient-orb ambient-orb-3" />
        <span ref={spotlightRef} className="ambient-spotlight" />
      </div>

      <header className="auth-topbar">
        <Link to="/showcase" className="auth-brand-link" aria-label="Hylire showcase">
          <div className="logo-icon logo-icon-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
              style={{ width: 15, height: 15 }}
              aria-hidden="true"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="logo-text" style={{ fontSize: '1.08rem' }}>Hylire</span>
        </Link>

        <div className="auth-topbar-right">
          <Link to="/showcase" className="dash-btn-outline">
            <span>Showcase</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <ThemeToggle variant="icon" />
        </div>
      </header>

      <main className="auth-main">
        <section className={`auth-panel${loading ? ' is-loading' : ''}`} aria-label="Sign in to Hylire">
          {loading && <div className="hl-linear-bar is-auth" aria-hidden="true" />}
          <div className="auth-panel-head">
            <span className="dash-eyebrow">Member Access</span>
            <h1 className="auth-panel-title">Sign in to Hylire</h1>
            <p className="auth-panel-sub">
              Access your construction projects, site operations, estimations, and team channels.
            </p>
          </div>

          {error && (
            <div className="ops-banner is-error" role="alert">
              <span className="ops-banner-main">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="ops-field">
              <label htmlFor="login-email" className="ops-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                placeholder="name@company.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                required
              />
            </div>

            <div className="ops-field">
              <label htmlFor="login-password" className="ops-label">
                Password
              </label>
              <div className="auth-pw-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  required
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="dash-btn-copper"
              style={{ width: '100%', minHeight: 44, marginTop: 4 }}
            >
              {loading ? (
                <>
                  <span className="hl-btn-spinner" aria-hidden="true" />
                  <span>Signing In…</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <div className="auth-notice">
            New accounts can only be provisioned by an authorized <strong>Builder</strong> or{' '}
            <strong>Admin</strong>. Contact your project administrator for credentials.
          </div>

          <div className="auth-demo-box">
            <span className="auth-demo-label">
              Demo Credentials (password: <code>password123</code>)
            </span>
            <div className="auth-demo-chips">
              {DEMO_LOGINS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => handleQuickLogin(demo.email)}
                  className="dash-btn-outline"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="auth-footer">
        <div className="auth-footer-links">
          <span>Hylire Construction Management Platform</span>
          <span aria-hidden="true">·</span>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={openCookieSettings}>
            Cookie Settings
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Login;
