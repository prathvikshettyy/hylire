import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Cookie, FileText, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../../components/common/ThemeToggle';
import { openCookieSettings } from '../../components/common/CookieConsent';

const LegalPageLayout = ({ eyebrow, title, subtitle, lastUpdated, sections = [] }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const backPath = user ? (user.role === 'worker' ? '/tasks' : '/') : '/';
  const backLabel = user ? 'Back to Portal' : 'Back to Showcase';

  return (
    <div className="legal-page">
      <header className="legal-topbar">
        <div className="legal-topbar-inner">
          <Link to="/" className="auth-brand-link" aria-label="Hylire home">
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

          <nav className="legal-nav" aria-label="Legal documents">
            <Link
              to="/privacy-policy"
              className={`legal-nav-link ${pathname === '/privacy-policy' ? 'is-active' : ''}`}
            >
              <Shield size={14} aria-hidden="true" />
              <span>Privacy Policy</span>
            </Link>
            <Link
              to="/terms"
              className={`legal-nav-link ${pathname === '/terms' ? 'is-active' : ''}`}
            >
              <FileText size={14} aria-hidden="true" />
              <span>Terms &amp; Conditions</span>
            </Link>
          </nav>

          <div className="legal-topbar-right">
            <button
              type="button"
              className="dash-btn-outline"
              onClick={openCookieSettings}
            >
              <Cookie size={14} aria-hidden="true" />
              <span>Cookies</span>
            </button>
            <ThemeToggle variant="icon" />
            <Link to={backPath} className="dash-btn-copper" style={{ minHeight: 36, padding: '0 14px' }}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="legal-main">
        <div className="legal-container">
          <div className="legal-hero">
            <span className="dash-eyebrow">{eyebrow}</span>
            <h1 className="legal-title">{title}</h1>
            <p className="legal-subtitle">{subtitle}</p>
            <div className="legal-meta">
              <span>Last updated: <strong>{lastUpdated}</strong></span>
              <span>·</span>
              <button
                type="button"
                className="legal-meta-btn"
                onClick={openCookieSettings}
              >
                Manage Cookie Preferences
              </button>
            </div>
          </div>

          <div className="legal-layout">
            <aside className="legal-toc" aria-label="On this page">
              <div className="legal-toc-title">On this page</div>
              <ul>
                {sections.map((sec, idx) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`}>
                      <span className="legal-toc-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{sec.heading}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </aside>

            <article className="legal-content">
              {sections.map((sec, idx) => (
                <section key={sec.id} id={sec.id} className="legal-section">
                  <h2 className="legal-section-heading">
                    <span className="legal-section-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span>{sec.heading}</span>
                  </h2>
                  <div className="legal-section-body">{sec.body}</div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>

      <footer className="legal-footer">
        <div className="legal-footer-inner">
          <span>© {new Date().getFullYear()} Hylire Construction Management Platform.</span>
          <div className="legal-footer-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <button type="button" onClick={openCookieSettings}>
              Cookie Settings
            </button>
            {!user && <Link to="/login">Sign In</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LegalPageLayout;
