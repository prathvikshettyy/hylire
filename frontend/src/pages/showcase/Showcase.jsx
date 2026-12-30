import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight, ArrowUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { mountLithoScene } from './lithoScene';
import './showcase.css';

const CAPABILITY_COLUMNS = [
  {
    title: 'Planning',
    items: [
      { label: 'Projects Portfolio', to: '/projects' },
      { label: 'Budget & Spend Tracking', to: '/projects' },
      { label: 'Executive Cockpit', to: '/' }
    ]
  },
  {
    title: 'Estimation',
    items: [
      { label: 'AI Multi-Model BOQ', to: '/calculators' },
      { label: 'IS 456 Concrete & Steel', to: '/calculators' },
      { label: 'Saved Estimates Vault', to: '/calculators' }
    ]
  },
  {
    title: 'Site Ops',
    items: [
      { label: 'Construction Sites', to: '/sites' },
      { label: 'Kanban Task Board', to: '/tasks' },
      { label: 'Real-Time Field Updates', to: '/' }
    ]
  },
  {
    title: 'Collaboration',
    items: [
      { label: 'Project Team Chat', to: '/chat' },
      { label: 'Document Vault', to: '/documents' },
      { label: 'Role-Based Access', to: '/profile' }
    ]
  }
];

const GUILD_ROWS = [
  {
    duration: '34s',
    reverse: false,
    members: [
      { name: 'John Builder', role: 'Builder · Admin', tag: 'HQ', outline: false },
      { name: 'Sarah Engineer', role: 'Site Engineer', tag: 'RCC', outline: true },
      { name: 'Mark Contractor', role: 'Contractor', tag: 'OPS', outline: false },
      { name: 'Robert Client', role: 'Client Owner', tag: 'FIN', outline: true }
    ]
  },
  {
    duration: '38s',
    reverse: true,
    members: [
      { name: 'David Worker', role: 'Field Execution', tag: 'SITE', outline: false },
      { name: 'XGBoost ML', role: 'Cost Champion', tag: 'R² 0.99', outline: true },
      { name: 'Random Forest', role: 'Ensemble Model', tag: 'BOQ', outline: false },
      { name: 'Gradient Boost', role: 'Risk Modeler', tag: 'IS 456', outline: true }
    ]
  },
  {
    duration: '32s',
    reverse: false,
    members: [
      { name: 'M25 Concrete', role: 'Mix Specification', tag: 'STRUCT', outline: false },
      { name: 'TMT Rebar', role: 'Steel Schedules', tag: 'BAR', outline: true },
      { name: 'Cloud Vault', role: 'Blueprint Archive', tag: 'DOCS', outline: false },
      { name: 'Live Stream', role: 'Site Telemetry', tag: 'SYNC', outline: true }
    ]
  }
];

const Showcase = () => {
  const { user } = useAuth();
  const [percent, setPercent] = useState(0);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const canvasWrapRef = useRef(null);
  const cursorRef = useRef(null);

  const portalPath = user ? (user.role === 'worker' ? '/tasks' : '/') : '/login';
  const portalLabel = user ? 'Open Portal' : 'Sign In';
  const linkTo = (target) => (user ? target : '/login');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctrl = mountLithoScene(canvasWrapRef.current, {
      reducedMotion: reduced,
      cursorEl: cursorRef.current,
      onProgress: (p) => setPercent(Math.round(p)),
      onReady: () => {
        window.setTimeout(() => setReady(true), reduced ? 0 : 280);
      }
    });

    const safetyTimer = window.setTimeout(() => setReady(true), 4500);

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / (maxScroll * 0.88)));
      ctrl.setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.16 }
    );
    document.querySelectorAll('.hl-reveal').forEach((el) => observer.observe(el));

    const cursorBindings = [];
    document.querySelectorAll('[data-cursor]').forEach((el) => {
      const size = Number(el.getAttribute('data-cursor')) || 64;
      const onEnter = () => ctrl.setCursorTarget(size, 0);
      const onLeave = () => ctrl.setCursorTarget(16, 2.6);
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      cursorBindings.push({ el, onEnter, onLeave });
    });

    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
      cursorBindings.forEach(({ el, onEnter, onLeave }) => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
      ctrl.dispose();
    };
  }, []);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={`hl-litho ${ready ? 'ready' : ''}`}>
      <div ref={canvasWrapRef} className="hl-litho-canvas-wrap" aria-hidden="true" />

      <header className="hl-litho-header">
        <nav>
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            data-cursor="110"
            className="hl-litho-logo"
            aria-label="Hylire home"
          >
            HYLIRE<i />
          </a>

          <ul className="hl-litho-nav-list">
            <li className="hl-litho-nav-hide-sm">
              <a
                href="#craft"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('craft');
                }}
                data-cursor="76"
              >
                Platform
              </a>
            </li>
            <li className="hl-litho-nav-hide-sm">
              <a
                href="#guild"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('guild');
                }}
                data-cursor="76"
              >
                Guild
              </a>
            </li>
            <li>
              <Link to={portalPath} data-cursor="88" className="hl-litho-nav-cta">
                {portalLabel}
              </Link>
            </li>
            <li>
              <button
                type="button"
                className="hl-litho-burger"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                data-cursor="72"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </li>
          </ul>
        </nav>
      </header>

      {menuOpen && (
        <>
          <div className="hl-litho-dropdown-backdrop" onClick={() => setMenuOpen(false)} />
          <div className="hl-litho-dropdown" role="dialog" aria-label="Showcase navigation">
            <button type="button" onClick={() => scrollToSection('home')}>
              Home
            </button>
            <button type="button" onClick={() => scrollToSection('craft')}>
              Platform
            </button>
            <button type="button" onClick={() => scrollToSection('guild')}>
              Builders Guild
            </button>
            <Link to={linkTo('/projects')} onClick={() => setMenuOpen(false)}>
              Projects
            </Link>
            <Link to={linkTo('/sites')} onClick={() => setMenuOpen(false)}>
              Construction Sites
            </Link>
            <Link to={linkTo('/tasks')} onClick={() => setMenuOpen(false)}>
              Task Board
            </Link>
            <Link to={linkTo('/calculators')} onClick={() => setMenuOpen(false)}>
              AI Estimator
            </Link>
            <Link to={linkTo('/documents')} onClick={() => setMenuOpen(false)}>
              Document Vault
            </Link>
            <Link to={linkTo('/chat')} onClick={() => setMenuOpen(false)}>
              Collaboration
            </Link>
            <Link to={portalPath} onClick={() => setMenuOpen(false)} style={{ color: 'var(--hl-copper)' }}>
              {portalLabel} →
            </Link>
          </div>
        </>
      )}

      <main className="hl-litho-content">
        <section id="home" className="hl-litho-hero">
          <div className="hl-litho-container" style={{ maxWidth: 'none' }}>
            <h1 className="hl-litho-hero-title">
              BUILD <span className="hl-litho-outline">WITH</span> PRECISION
            </h1>
            <p className="hl-litho-hero-desc hl-litho-subtitle">
              We unify <strong>AI cost modeling</strong>, live <strong>site telemetry</strong>, and{' '}
              <strong>field execution</strong> — helping builders command every structure{' '}
              <strong>from foundation to handover.</strong>
            </p>
            <div className="hl-litho-hero-actions">
              <Link to={portalPath} className="hl-litho-btn-solid" data-cursor="90">
                {portalLabel}
                <ArrowUpRight size={16} />
              </Link>
              <Link to={linkTo('/calculators')} className="hl-litho-btn-ghost" data-cursor="90">
                AI Estimator
              </Link>
            </div>
          </div>
        </section>

        <section id="craft" className="hl-litho-craft">
          <div className="hl-litho-ov">
            <h2 className="hl-litho-marquee-lg hl-litho-strip" style={{ '--hl-dur': '28s' }}>
              <span className="hl-litho-outline">Our Platform</span>
              <span>Our Platform</span>
              <span className="hl-litho-outline">Our Platform</span>
              <span>Our Platform</span>
            </h2>
          </div>

          <div className="hl-litho-container">
            <div className="hl-litho-cols">
              {CAPABILITY_COLUMNS.map((col, idx) => (
                <div
                  key={col.title}
                  className="hl-litho-col hl-reveal"
                  style={{ transitionDelay: `${idx * 90}ms` }}
                >
                  <h3>{col.title}</h3>
                  <ul>
                    {col.items.map((item) => (
                      <li key={item.label} data-cursor="56">
                        <Link to={linkTo(item.to)}>{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="guild" className="hl-litho-guild">
          <div className="hl-litho-container">
            <div className="hl-litho-guild-copy hl-reveal">
              <h2 className="hl-litho-title">
                OUR
                <br />
                <span className="hl-litho-outline">BUILDERS</span>
                <br />
                GUILD
              </h2>
              <p className="hl-litho-subtitle">
                A unified team of <strong>builders</strong>, <strong>engineers</strong>, <strong>contractors</strong>,
                and <strong>ML estimators</strong> turning architectural plans into on-budget reality.
              </p>
            </div>
          </div>
        </section>

        <div className="hl-litho-ov">
          {GUILD_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`hl-litho-row hl-litho-strip ${rowIdx === 0 ? 'first' : ''} ${row.reverse ? 'reverse' : ''}`}
              style={{ '--hl-dur': row.duration }}
            >
              {[...row.members, ...row.members].map((member, mIdx) => (
                <span key={`${member.name}-${mIdx}`} className="hl-litho-member">
                  <span className="hl-litho-who">
                    <span className={member.outline ? 'hl-litho-outline' : ''}>{member.name}</span>
                    <span className="hl-litho-role">{member.role}</span>
                    <span className="hl-litho-badge">{member.tag}</span>
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>

        <footer className="hl-litho-footer">
          <div className="hl-litho-container hl-litho-footer-inner">
            <div>
              <div className="hl-litho-logo">
                HYLIRE<i />
              </div>
              <p className="hl-litho-footer-note" style={{ marginTop: 8 }}>
                Construction Management &amp; AI Cost Intelligence
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to={portalPath} className="hl-litho-btn-solid" data-cursor="84">
                {portalLabel}
                <ArrowUpRight size={16} />
              </Link>
              <button
                type="button"
                className="hl-litho-btn-ghost"
                data-cursor="72"
                onClick={() => scrollToSection('home')}
              >
                <ArrowUp size={15} />
                Top
              </button>
            </div>
          </div>
        </footer>
      </main>

      <div ref={cursorRef} className="hl-litho-cursor" aria-hidden="true" />

      <div className={`hl-litho-loader ${ready ? 'hidden' : ''}`} aria-live="polite">
        <h3>HYLIRE</h3>
        <span>{percent}%</span>
      </div>
    </div>
  );
};

export default Showcase;
