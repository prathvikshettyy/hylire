import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Check, UserPlus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSupabaseRealtime } from '../../hooks/useSupabaseRealtime';
import { ADMIN_ROLES } from '../../utils/constants';
import { fetchDashboardStats, getLocalDashboardStats } from '../../services/monitoringService';
import ExpenditureTrendChart from '../../components/charts/ExpenditureTrendChart';
import BudgetComparisonChart from '../../components/charts/BudgetComparisonChart';
import SpentBreakdownModal from '../../components/common/SpentBreakdownModal';
import DashboardHeroInsights from './DashboardHeroInsights';
import DashboardCalendarTasks from './DashboardCalendarTasks';
import DashboardOverview from './DashboardOverview';
import SiteProgressOverview from './SiteProgressOverview';
import RecentActivities from './RecentActivities';

const Dashboard = () => {
  const { user, token } = useAuth();
  const isAdmin = Boolean(user && ADMIN_ROLES.includes(String(user.role || '').toLowerCase()));
  const [stats, setStats] = useState(() => getLocalDashboardStats());
  const [loading, setLoading] = useState(false);
  const [syncState, setSyncState] = useState('idle');
  const [syncCycle, setSyncCycle] = useState(0);
  const [selectedProjectForSpend, setSelectedProjectForSpend] = useState(null);
  const syncTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const loadStats = useCallback(
    async ({ manual = false } = {}) => {
      setStats(getLocalDashboardStats());
      setLoading(true);
      if (manual) {
        if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
        setSyncState('syncing');
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const startTime = Date.now();

      try {
        const updated = await fetchDashboardStats(token);
        if (manual && !prefersReduced) {
          const remaining = Math.max(0, 650 - (Date.now() - startTime));
          if (remaining > 0) {
            await new Promise((resolve) => {
              syncTimerRef.current = window.setTimeout(resolve, remaining);
            });
          }
        }
        setStats(updated);
        if (manual) {
          setSyncCycle((prev) => prev + 1);
          setSyncState('synced');
          syncTimerRef.current = window.setTimeout(() => {
            setSyncState('idle');
          }, 1600);
        }
      } finally {
        setLoading(false);
        if (manual) {
          setSyncState((prev) => (prev === 'syncing' ? 'idle' : prev));
        }
      }
    },
    [token]
  );

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useSupabaseRealtime(
    ['projects', 'sites', 'tasks', 'expenses', 'materials', 'cost_estimations'],
    () => loadStats({ manual: false }),
    'dashboard-sync'
  );

  const monthlyData =
    Array.isArray(stats.monthlyExpenditure) && stats.monthlyExpenditure.length > 0
      ? stats.monthlyExpenditure
      : [];

  const projectCompData =
    Array.isArray(stats.projectComparison) && stats.projectComparison.length > 0
      ? stats.projectComparison
      : [];

  return (
    <>
      <div className="main-view dash-view">
        {/* SECTION 1: Dashboard Header */}
        <header className="dash-header">
          <div className="dash-header-copy">
            <span className="dash-eyebrow">Project Intelligence</span>
            <h1 className="dash-title">Construction Dashboard</h1>
            <p className="dash-subtitle">
              Portfolio budgets, expenditure trends, active site progress, and field activity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadStats({ manual: true })}
            disabled={loading}
            aria-busy={loading}
            className={`dash-sync-btn${syncState === 'syncing' ? ' is-syncing' : ''}${syncState === 'synced' ? ' is-synced' : ''}`}
          >
            {syncState === 'synced' ? (
              <Check size={15} strokeWidth={2.3} className="dash-sync-check" aria-hidden="true" />
            ) : (
              <RefreshCw
                size={15}
                strokeWidth={2}
                className={loading || syncState === 'syncing' ? 'spin-anim' : ''}
                aria-hidden="true"
              />
            )}
            <span>
              {loading || syncState === 'syncing'
                ? 'Syncing…'
                : syncState === 'synced'
                  ? 'Synced'
                  : 'Sync Analytics'}
            </span>
          </button>
        </header>

        {(loading || syncState === 'syncing') && <div className="hl-linear-bar" aria-hidden="true" />}

        <div
          key={syncCycle}
          className={`dash-sync-surface${syncState === 'syncing' ? ' is-syncing' : ''}`}
        >
          {/* SECTION 1B: Hero Greeting + AI Insights alongside Calendar & My Tasks */}
          <div className="dash-top-grid">
            <div className="dash-top-main">
              <DashboardHeroInsights user={user} stats={stats} />
              <DashboardOverview stats={stats} />
            </div>
            <DashboardCalendarTasks stats={stats} />
          </div>

          {/* SECTION 3A: Monthly Expenditure Trend & Project Budget Comparison */}
          <div className="dash-grid-2">
            <ExpenditureTrendChart monthlyData={monthlyData} statsVersion={stats} />
            <BudgetComparisonChart
              projectCompData={projectCompData}
              onSelectProjectForSpend={setSelectedProjectForSpend}
            />
          </div>

          {/* SECTION 3B: Active Sites Progress & Recent Activities */}
          <div className="dash-grid-2">
            <SiteProgressOverview siteStats={stats.siteStats || []} />
            <RecentActivities />
          </div>

          {/* Admin-only Account Provisioning Card */}
          {isAdmin && (
            <section className="dash-panel" aria-label="Account provisioning">
              <div
                className="dash-fin-card is-accent"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 16
                }}
              >
                <div style={{ minWidth: 0, flex: '1 1 240px' }}>
                  <div className="dash-fin-card-top" style={{ marginBottom: 6 }}>
                    <span className="dash-fin-card-label">
                      <UserPlus size={14} strokeWidth={1.85} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
                      Account Provisioning
                    </span>
                    <span className="dash-pill is-copper">Builder</span>
                  </div>
                  <div className="dash-fin-card-value" style={{ fontSize: '1.1rem', marginBottom: 4 }}>
                    Team &amp; Client Access
                  </div>
                  <p className="dash-fin-card-desc" style={{ margin: 0 }}>
                    Register accounts for Engineers, Contractors, Workers, and Clients.
                  </p>
                </div>
                <Link to="/register" className="dash-btn-copper" style={{ minHeight: 40, padding: '0 20px' }}>
                  <UserPlus size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Create User Account</span>
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Spent Breakdown Modal */}
      {selectedProjectForSpend && (
        <SpentBreakdownModal
          project={selectedProjectForSpend}
          onClose={() => setSelectedProjectForSpend(null)}
          onExpenseAdded={() => setStats(getLocalDashboardStats())}
        />
      )}
    </>
  );
};

export default Dashboard;
