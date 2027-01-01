import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Check,
  FolderKanban,
  HardHat,
  Calculator,
  CheckSquare,
  TrendingUp,
  FileText,
  MessageSquare,
  Lock
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { openCookieSettings } from '../../components/common/CookieConsent';
import BrandLogo from '../../components/common/BrandLogo';
import { mountLithoScene } from './lithoScene';
import './showcase.css';

/* Lightweight CSS previews illustrating actual Hylire product modules (no fake customer data) */
const CapabilityPreview = ({ kind }) => {
  switch (kind) {
    case 'projects':
      return (
        <div className="hl-preview-frame" aria-label="Project management interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /projects
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            {[
              { name: 'Commercial Tower — Phase I', meta: 'Budget · Timeline · Client Assignment', status: 'Active', cls: 'is-ok', pct: 68 },
              { name: 'Campus Academic Block', meta: 'Budget · Site Allocation · Status', status: 'Planning', cls: 'is-copper', pct: 24 },
              { name: 'Residential Enclave B', meta: 'Budget · Cost Tracking · Milestones', status: 'Review', cls: 'is-slate', pct: 82 }
            ].map((item) => (
              <div key={item.name} className="hl-pv-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div className="hl-pv-title">{item.name}</div>
                    <div className="hl-pv-sub">{item.meta}</div>
                  </div>
                  <span className={`hl-pv-badge ${item.cls}`}>{item.status}</span>
                </div>
                <div className="hl-pv-bar-track">
                  <div className="hl-pv-bar-fill" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'sites':
      return (
        <div className="hl-preview-frame" aria-label="Construction site management interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /sites
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            <div className="hl-pv-grid-2">
              {[
                { name: 'North Block — Main Site', info: 'Linked project · Assigned engineer', status: 'Active', cls: 'is-ok' },
                { name: 'South Wing — Foundation', info: 'Site address · Active workfront', status: 'Active', cls: 'is-ok' },
                { name: 'East Perimeter Annex', info: 'Engineering review · Status toggle', status: 'Planning', cls: 'is-warn' },
                { name: 'Utility & Drain Sector', info: 'Task roster · Progress tracking', status: 'Handover', cls: 'is-slate' }
              ].map((s) => (
                <div key={s.name} className="hl-pv-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="hl-pv-title" style={{ fontSize: '0.78rem' }}>{s.name}</span>
                  </div>
                  <span className="hl-pv-sub" style={{ fontSize: '0.68rem' }}>{s.info}</span>
                  <span className={`hl-pv-badge ${s.cls}`} style={{ alignSelf: 'flex-start' }}>{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'estimation':
      return (
        <div className="hl-preview-frame" aria-label="AI cost estimation interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /calculators
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            <div className="hl-pv-grid-3">
              {[
                { k: 'Floor Area', v: 'sq. ft.' },
                { k: 'Floors', v: 'G + N' },
                { k: 'Concrete Grade', v: 'M20 / M25' },
                { k: 'Wall Thickness', v: '4.5" / 9"' },
                { k: 'Steel %', v: 'RCC Spec' },
                { k: 'Wastage Factor', v: 'Configurable' }
              ].map((f) => (
                <div key={f.k} className="hl-pv-field">
                  <div className="hl-pv-field-k">{f.k}</div>
                  <div className="hl-pv-field-v">{f.v}</div>
                </div>
              ))}
            </div>
            <div className="hl-pv-row">
              <div>
                <div className="hl-pv-title">Multi-Model Cost &amp; Material Breakdown</div>
                <div className="hl-pv-sub">Bricks, cement, steel, plaster, tiles &amp; printable summary</div>
              </div>
              <span className="hl-pv-badge is-copper">Saved Vault</span>
            </div>
          </div>
        </div>
      );

    case 'tasks':
      return (
        <div className="hl-preview-frame" aria-label="Task board interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /tasks
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            <div className="hl-pv-grid-4">
              {[
                { h: 'To Do', cards: ['Scaffolding staging', 'Material requisition'] },
                { h: 'In Progress', cards: ['Column shuttering', 'Masonry brickwork'] },
                { h: 'Review', cards: ['Rebar tie inspection'] },
                { h: 'Completed', cards: ['Footing pour', 'Soil compaction'] }
              ].map((col) => (
                <div key={col.h} className="hl-pv-col">
                  <div className="hl-pv-col-h">{col.h}</div>
                  {col.cards.map((c) => (
                    <div key={c} className="hl-pv-card">{c}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'financial':
      return (
        <div className="hl-preview-frame" aria-label="Financial monitoring interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              / (Dashboard)
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            <svg viewBox="0 0 420 110" className="hl-pv-chart" aria-hidden="true">
              <line x1="20" y1="22" x2="400" y2="22" stroke="rgba(226,232,240,0.08)" strokeDasharray="4 4" />
              <line x1="20" y1="54" x2="400" y2="54" stroke="rgba(226,232,240,0.08)" strokeDasharray="4 4" />
              <line x1="20" y1="86" x2="400" y2="86" stroke="rgba(226,232,240,0.14)" />
              <path
                d="M 24 78 L 98 66 L 172 60 L 246 44 L 320 38 L 394 24 L 394 86 L 24 86 Z"
                fill="rgba(59,130,246,0.14)"
              />
              <path
                d="M 24 78 L 98 66 L 172 60 L 246 44 L 320 38 L 394 24"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {[
                [24, 78], [98, 66], [172, 60], [246, 44], [320, 38], [394, 24]
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#111827" stroke="#60a5fa" strokeWidth="2" />
              ))}
            </svg>
            <div className="hl-pv-grid-3">
              {[
                { k: 'Allocated', v: 'Budget Cap' },
                { k: 'Recorded Spend', v: 'Itemized' },
                { k: 'Overrun Check', v: 'Threshold' }
              ].map((m) => (
                <div key={m.k} className="hl-pv-field">
                  <div className="hl-pv-field-k">{m.k}</div>
                  <div className="hl-pv-field-v">{m.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'documents':
      return (
        <div className="hl-preview-frame" aria-label="Document vault interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /documents
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            {[
              { name: 'Blueprints & CAD', meta: 'Categorized architectural drawings', badge: 'Drawing', cls: 'is-copper' },
              { name: 'Structural Drawings', meta: 'Column, slab & foundation schedules', badge: 'PDF', cls: 'is-slate' },
              { name: 'Vendor Contracts & Invoices', meta: 'Agreements, BOQ sheets & approvals', badge: 'Vault', cls: 'is-ok' },
              { name: 'Safety & Site Photographs', meta: 'Compliance filings & visual logs', badge: 'Archive', cls: 'is-warn' }
            ].map((d) => (
              <div key={d.name} className="hl-pv-row">
                <div>
                  <div className="hl-pv-title">{d.name}</div>
                  <div className="hl-pv-sub">{d.meta}</div>
                </div>
                <span className={`hl-pv-badge ${d.cls}`}>{d.badge}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'collaboration':
      return (
        <div className="hl-preview-frame" aria-label="Team collaboration interface preview">
          <div className="hl-preview-bar">
            <span className="hl-preview-bar-left">
              <span className="hl-preview-dots"><span /><span /><span /></span>
              /chat
            </span>
            <span className="hl-preview-tag">Interface Preview</span>
          </div>
          <div className="hl-preview-body">
            <div className="hl-pv-msg">
              <div className="hl-pv-msg-meta">Site Engineer · Project Channel</div>
              Foundation inspection checklist uploaded to the Document Vault for review.
            </div>
            <div className="hl-pv-msg is-own">
              <div className="hl-pv-msg-meta">Builder · Approved</div>
              Confirmed. Ready to advance the slab task stage on the board.
            </div>
            <div className="hl-pv-msg">
              <div className="hl-pv-msg-meta">Contractor · Logistics</div>
              Material delivery schedule synced with site supervisor roster.
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};

const CAPABILITIES = [
  {
    id: 'capability-projects',
    num: '01',
    shortLabel: 'Projects',
    eyebrow: 'Portfolio Control',
    title: 'Project Management',
    icon: FolderKanban,
    to: '/projects',
    managementOnly: true,
    desc: 'Organize active and planned builds from a single portfolio workspace with structured budgets, start and end schedules, and status tracking.',
    features: [
      'Create, edit, and oversee project portfolios',
      'Track authorized budgets and current expenditure per project',
      'Link construction sites, tasks, and documents to each build'
    ],
    preview: 'projects'
  },
  {
    id: 'capability-sites',
    num: '02',
    shortLabel: 'Sites',
    eyebrow: 'Field Operations',
    title: 'Construction Site Management',
    icon: HardHat,
    to: '/sites',
    managementOnly: true,
    desc: 'Map every physical site to its parent project, assign responsible engineers, and keep field status visible across all active workfronts.',
    features: [
      'Project-linked site registry with location details',
      'Assign site engineers and update operational status',
      'Monitor task completion percentages per site'
    ],
    preview: 'sites'
  },
  {
    id: 'capability-estimation',
    num: '03',
    shortLabel: 'AI Estimator',
    eyebrow: 'Pre-Construction Intelligence',
    title: 'AI Cost Estimation',
    icon: Calculator,
    to: '/calculators',
    desc: 'Run multi-model cost and material estimations directly from structural parameters—covering floor area, floors, concrete grade, wall thickness, steel ratio, plaster, tiles, and wastage.',
    features: [
      'Multi-model estimation workflow with configurable structural inputs',
      'Material quantity breakdown for masonry, concrete, plaster & tiles',
      'Saved Estimates Vault with printable estimate reports'
    ],
    preview: 'estimation'
  },
  {
    id: 'capability-tasks',
    num: '04',
    shortLabel: 'Tasks',
    eyebrow: 'Execution Workflow',
    title: 'Task and Workforce Management',
    icon: CheckSquare,
    to: '/tasks',
    desc: 'Move work across a clear four-stage Kanban board—To Do, In Progress, Review Stage, and Completed—so supervisors and crews stay aligned on daily priorities.',
    features: [
      'Four-stage Kanban board tailored to site execution',
      'Priority levels, deadlines, and worker task assignments',
      'Focused task workbench view for field worker accounts'
    ],
    preview: 'tasks'
  },
  {
    id: 'capability-financial',
    num: '05',
    shortLabel: 'Financials',
    eyebrow: 'Budget Visibility',
    title: 'Financial Monitoring',
    icon: TrendingUp,
    to: '/',
    managementOnly: true,
    desc: 'Track portfolio capital, recorded expenditure, remaining capacity, and overrun warnings from a unified dashboard with itemized spend breakdowns.',
    features: [
      'Allocated vs. spent comparison bars with threshold alerts',
      'Monthly expenditure trend chart and portfolio KPI summary',
      'Itemized spend breakdown modal and expense logging'
    ],
    preview: 'financial'
  },
  {
    id: 'capability-documents',
    num: '06',
    shortLabel: 'Documents',
    eyebrow: 'Central Archive',
    title: 'Document Management',
    icon: FileText,
    to: '/documents',
    desc: 'Keep blueprints, structural drawings, vendor contracts, invoices, safety compliance filings, and site photographs organized inside project-specific vaults.',
    features: [
      'Categorized uploads across six construction document types',
      'In-portal document preview and organized file listings',
      'Scoped per project so teams locate drawings quickly'
    ],
    preview: 'documents'
  },
  {
    id: 'capability-collaboration',
    num: '07',
    shortLabel: 'Collaboration',
    eyebrow: 'Team Coordination',
    title: 'Team Collaboration',
    icon: MessageSquare,
    to: '/chat',
    desc: 'Connect builders, engineers, contractors, workers, and clients inside project-scoped messaging channels alongside real-time field update feeds.',
    features: [
      'Project-specific team chat with role labels',
      'Categorized field updates posted directly to the dashboard',
      'Role-aware permissions aligned to project accountability'
    ],
    preview: 'collaboration'
  }
];

/* Purely authentic professional construction roles (no fictional people, ML models, or materials) */
const GUILD_DISCIPLINES = [
  'Builder & Owner',
  'Site Engineer',
  'General Contractor',
  'Project Manager',
  'Field Supervisor',
  'Project Architect',
  'Quantity Surveyor',
  'Structural Engineer',
  'Safety Officer',
  'Client Stakeholder'
];

/* Grounded directly in Hylire's actual RBAC roles (constants.js) */
const ROLE_ACCESS_MATRIX = [
  {
    code: 'ROLE 01',
    name: 'Builder / Admin',
    desc: 'Full oversight across projects, budgets, construction sites, document vaults, estimates, and user account provisioning.'
  },
  {
    code: 'ROLE 02',
    name: 'Site Engineer',
    desc: 'Manages tasks and allocations at assigned sites, runs structural estimations, uploads reports, and coordinates in team chat.'
  },
  {
    code: 'ROLE 03',
    name: 'Contractor',
    desc: 'Organizes checklists, tracks material requirements, advances task stages, and shares bills and contracts in the vault.'
  },
  {
    code: 'ROLE 04',
    name: 'Field Worker',
    desc: 'Accesses a streamlined daily task workbench to update progress from To Do through Review Stage and view supervisor details.'
  },
  {
    code: 'ROLE 05',
    name: 'Client Owner',
    desc: 'Reviews project progress, completed tasks, cost estimates, budget reports, approved drawings, and supervisor messages.'
  }
];

const Showcase = () => {
  const { user } = useAuth();
  const [percent, setPercent] = useState(0);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const canvasWrapRef = useRef(null);
  const cursorRef = useRef(null);

  const portalPath = user ? (user.role === 'worker' ? '/tasks' : '/') : '/login';
  const portalLabel = user ? 'Open Portal' : 'Sign In';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = mq.matches;
    setReducedMotion(reduced);

    const ctrl = mountLithoScene(canvasWrapRef.current, {
      reducedMotion: reduced,
      cursorEl: cursorRef.current,
      onProgress: (p) => setPercent(Math.round(p)),
      onFallback: () => setWebglFallback(true),
      onReady: () => {
        window.setTimeout(() => setReady(true), reduced ? 0 : 180);
      }
    });

    const safetyTimer = window.setTimeout(() => setReady(true), 3200);

    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / (maxScroll * 0.9)));
      ctrl.setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.hl-reveal').forEach((el) => observer.observe(el));

    const cursorBindings = [];
    if (!reduced) {
      document.querySelectorAll('[data-cursor]').forEach((el) => {
        const size = Number(el.getAttribute('data-cursor')) || 48;
        const onEnter = () => ctrl.setCursorTarget(size);
        const onLeave = () => ctrl.setCursorTarget(14);
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        cursorBindings.push({ el, onEnter, onLeave });
      });
    }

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

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className={`hl-litho ${ready ? 'ready' : ''} ${reducedMotion ? '' : 'hl-custom-cursor'}`}>
      {/* Fixed Architectural Particle Scene (with CSS grid fallback) */}
      <div
        ref={canvasWrapRef}
        className={`hl-litho-canvas-wrap ${webglFallback ? 'is-fallback' : ''}`}
        aria-hidden="true"
      />
      <div className="hl-litho-scrim" aria-hidden="true" />

      {/* Header Navigation */}
      <header className={`hl-litho-header ${scrolled ? 'is-scrolled' : ''}`}>
        <nav aria-label="Showcase navigation">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            data-cursor="54"
            className="hl-litho-logo"
            aria-label="Hylire home"
            style={{ gap: 10 }}
          >
            <BrandLogo size="sm" />
            <span>HYLIRE</span><i />
          </a>

          <ul className="hl-litho-nav-list">
            <li className="hl-litho-nav-hide-sm">
              <a
                href="#capabilities"
                className="hl-litho-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('capabilities');
                }}
                data-cursor="46"
              >
                Capabilities
              </a>
            </li>
            <li className="hl-litho-nav-hide-sm">
              <a
                href="#capability-estimation"
                className="hl-litho-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('capability-estimation');
                }}
                data-cursor="46"
              >
                AI Estimator
              </a>
            </li>
            <li className="hl-litho-nav-hide-sm">
              <a
                href="#guild"
                className="hl-litho-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('guild');
                }}
                data-cursor="46"
              >
                Roles
              </a>
            </li>
            <li>
              <Link to={portalPath} data-cursor="52" className="hl-litho-nav-cta">
                <span>{portalLabel}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <button
                type="button"
                className="hl-litho-burger"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </li>
          </ul>
        </nav>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <>
          <div className="hl-litho-dropdown-backdrop" onClick={() => setMenuOpen(false)} />
          <div className="hl-litho-dropdown" role="dialog" aria-label="Showcase navigation menu">
            <div className="hl-litho-dropdown-head">
              <span className="hl-litho-logo" style={{ gap: 10 }}>
                <BrandLogo size="sm" />
                <span>HYLIRE</span><i />
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                style={{ padding: 6 }}
              >
                <X size={20} />
              </button>
            </div>
            <button type="button" className="hl-litho-dropdown-item" onClick={() => scrollToSection('home')}>
              Overview
            </button>
            <button type="button" className="hl-litho-dropdown-item" onClick={() => scrollToSection('capabilities')}>
              Product Capabilities
            </button>
            <button type="button" className="hl-litho-dropdown-item" onClick={() => scrollToSection('capability-estimation')}>
              AI Cost Estimation
            </button>
            <button type="button" className="hl-litho-dropdown-item" onClick={() => scrollToSection('guild')}>
              Roles &amp; Access
            </button>
            <Link
              to={portalPath}
              className="hl-litho-dropdown-item"
              onClick={() => setMenuOpen(false)}
              style={{ color: 'var(--hl-copper-bright)', marginTop: 8 }}
            >
              <span>{portalLabel}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </>
      )}

      <main className="hl-litho-content">
        {/* SECTION 1: HERO */}
        <section id="home" className="hl-hero">
          <div className="hl-container">
            <div className="hl-hero-inner">
              <span className="hl-eyebrow">Architectural Construction Intelligence</span>
              <h1 className="hl-hero-title">
                BUILD <span className="hl-outline">WITH</span>
                <br />
                PRECISION
              </h1>
              <p className="hl-hero-desc">
                Hylire brings project portfolios, active construction sites, multi-model cost estimation,
                task boards, financial tracking, document vaults, and team collaboration into one unified workspace.
              </p>
              <div className="hl-hero-actions">
                <Link to={portalPath} className="hl-btn-primary" data-cursor="56">
                  <span>{portalLabel}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('capability-estimation')}
                  className="hl-btn-secondary"
                  data-cursor="56"
                >
                  <span>Explore AI Estimator</span>
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
              </div>
              <div className="hl-hero-meta">
                <span><strong>7 Modules</strong> · Projects to Team Chat</span>
                <span><strong>Role-Based</strong> · Builder, Engineer, Contractor, Worker &amp; Client</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="hl-scroll-cue"
            onClick={() => scrollToSection('capabilities')}
            aria-label="Scroll to product capabilities"
          >
            <span>Scroll</span>
            <ArrowDown size={13} aria-hidden="true" />
          </button>
        </section>

        {/* SECTION 2: PRODUCT CAPABILITIES */}
        <section id="capabilities" className="hl-capabilities" aria-label="Product capabilities">
          <div className="hl-container">
            <div className="hl-cap-header hl-reveal">
              <div className="hl-cap-header-copy">
                <span className="hl-eyebrow">Platform Modules</span>
                <h2 className="hl-section-title">Engineered for the full project lifecycle.</h2>
                <p className="hl-section-desc">
                  Every capability below mirrors a real module inside the Hylire portal. Preview how teams plan,
                  estimate, execute, and track active builds.
                </p>
              </div>
            </div>

            {/* Quick Module Index Bar */}
            <nav className="hl-cap-index" aria-label="Platform modules index">
              {CAPABILITIES.map((cap) => (
                <a
                  key={cap.id}
                  href={`#${cap.id}`}
                  className="hl-cap-index-link"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(cap.id);
                  }}
                >
                  <span className="hl-cap-index-num">{cap.num}</span>
                  <span className="hl-cap-index-name">{cap.shortLabel}</span>
                </a>
              ))}
            </nav>

            {/* Alternating Capability Showcase Sections */}
            <div className="hl-cap-list">
              {CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                const isRestrictedForWorker = Boolean(user && user.role === 'worker' && cap.managementOnly);
                const ctaTarget = user ? cap.to : '/login';
                const ctaText = user ? `Open ${cap.shortLabel}` : 'Sign in to access';

                return (
                  <article
                    key={cap.id}
                    id={cap.id}
                    className={`hl-cap-band hl-reveal ${idx % 2 === 1 ? 'is-reverse' : ''}`}
                  >
                    <div className="hl-cap-copy">
                      <div className="hl-cap-meta">
                        <span>{cap.num}</span>
                        <span>·</span>
                        <span>{cap.eyebrow}</span>
                      </div>
                      <h3 className="hl-cap-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Icon size={22} strokeWidth={1.75} style={{ color: 'var(--hl-copper)', flexShrink: 0 }} aria-hidden="true" />
                        <span>{cap.title}</span>
                      </h3>
                      <p className="hl-cap-desc">{cap.desc}</p>
                      <ul className="hl-cap-features">
                        {cap.features.map((feat) => (
                          <li key={feat}>
                            <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      {isRestrictedForWorker ? (
                        <span className="hl-cap-cta" style={{ opacity: 0.72, cursor: 'default' }}>
                          <Lock size={13} strokeWidth={2} aria-hidden="true" />
                          <span>Management role required</span>
                        </span>
                      ) : (
                        <>
                          <Link to={ctaTarget} className="hl-cap-cta" data-cursor="48">
                            {!user && <Lock size={13} strokeWidth={2} aria-hidden="true" />}
                            <span>{ctaText}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                          {!user && (
                            <span className="hl-cap-cta-note">Member authentication required</span>
                          )}
                        </>
                      )}
                    </div>

                    <div className="hl-cap-visual">
                      <CapabilityPreview kind={cap.preview} />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: BUILDERS GUILD (ROLES & ACCESS MATRIX) */}
        <section id="guild" className="hl-guild" aria-label="Builders Guild and roles">
          <div className="hl-container">
            <div className="hl-guild-head hl-reveal">
              <span className="hl-eyebrow">Builders Guild</span>
              <h2 className="hl-section-title">Structured around real construction roles.</h2>
              <p className="hl-section-desc">
                One workspace shaped around the responsibilities of owners, site engineers, contractors,
                field crews, and project clients—each with role-scoped access.
              </p>
            </div>
          </div>

          {/* Clean Disciplines Marquee (professional roles only) */}
          <div className="hl-marquee-wrap" aria-hidden="true">
            <div className="hl-marquee-strip">
              {[...GUILD_DISCIPLINES, ...GUILD_DISCIPLINES].map((role, idx) => (
                <span
                  key={`${role}-${idx}`}
                  className={`hl-marquee-item ${idx % 2 === 1 ? 'is-dim' : ''}`}
                >
                  <span>{role}</span>
                  <span className="hl-marquee-dot" />
                </span>
              ))}
            </div>
          </div>

          <div className="hl-container">
            <div className="hl-roles-grid hl-reveal">
              {ROLE_ACCESS_MATRIX.map((role) => (
                <div key={role.code} className="hl-role-card">
                  <span className="hl-role-code">{role.code}</span>
                  <h3 className="hl-role-name">{role.name}</h3>
                  <p className="hl-role-desc">{role.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: CLOSING CTA */}
        <section className="hl-closing" aria-label="Get started">
          <div className="hl-container">
            <div className="hl-closing-card hl-reveal">
              <div className="hl-closing-copy">
                <span className="hl-eyebrow">Member Portal</span>
                <h2 className="hl-section-title">Bring precision to your next build.</h2>
                <p className="hl-section-desc">
                  Sign in with your organization account to access projects, site tracking, cost estimation,
                  task boards, documents, and team messaging.
                </p>
              </div>
              <div className="hl-closing-actions">
                <Link to={portalPath} className="hl-btn-primary" data-cursor="56">
                  <span>{portalLabel}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="hl-btn-secondary"
                  data-cursor="48"
                  onClick={() => scrollToSection('home')}
                >
                  <ArrowUp size={15} aria-hidden="true" />
                  <span>Back to Top</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="hl-footer">
          <div className="hl-container">
            <div className="hl-footer-grid">
              <div>
                <div className="hl-litho-logo" style={{ gap: 10 }}>
                  <BrandLogo size="sm" />
                  <span>HYLIRE</span><i />
                </div>
                <p className="hl-footer-note">
                  Construction management and cost intelligence platform designed for project clarity,
                  field execution, and disciplined financial control.
                </p>
              </div>

              <div className="hl-footer-col">
                <h4>Explore</h4>
                <ul>
                  <li><button type="button" onClick={() => scrollToSection('capabilities')}>Platform Capabilities</button></li>
                  <li><button type="button" onClick={() => scrollToSection('capability-estimation')}>AI Cost Estimation</button></li>
                  <li><button type="button" onClick={() => scrollToSection('capability-financial')}>Financial Monitoring</button></li>
                  <li><button type="button" onClick={() => scrollToSection('guild')}>Roles &amp; Access</button></li>
                </ul>
              </div>

              <div className="hl-footer-col">
                <h4>Workspace</h4>
                <ul>
                  <li>
                    <Link to={portalPath}>
                      {user ? 'Open Portal' : 'Member Access · Sign In'}
                    </Link>
                  </li>
                  <li><button type="button" onClick={() => scrollToSection('home')}>Back to Top</button></li>
                  <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                  <li><Link to="/terms">Terms &amp; Conditions</Link></li>
                  <li><button type="button" onClick={openCookieSettings}>Cookie Settings</button></li>
                </ul>
              </div>
            </div>

            <div className="hl-footer-bottom">
              <span>© {new Date().getFullYear()} Hylire. Construction Management Platform.</span>
              <span>Protected modules require authenticated access.</span>
            </div>
          </div>
        </footer>
      </main>

      {/* Subtle Desktop Custom Cursor */}
      {!reducedMotion && <div ref={cursorRef} className="hl-litho-cursor" aria-hidden="true" />}

      {/* Minimal Architectural Loader */}
      <div className={`hl-litho-loader ${ready ? 'hidden' : ''}`} aria-live="polite">
        <div className="hl-litho-loader-brand" style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
          <BrandLogo />
          <span>HYLIRE</span><i />
        </div>
        <div className="hl-litho-loader-bar" aria-hidden="true">
          <span style={{ width: `${percent}%` }} />
        </div>
        <span className="hl-litho-loader-pct">{percent}%</span>
      </div>
    </div>
  );
};

export default Showcase;
