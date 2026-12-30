import React, { useEffect, useState, useCallback, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { fetchDashboardStats, getLocalDashboardStats } from '../../services/monitoringService';
import ExpenditureTrendChart from '../../components/charts/ExpenditureTrendChart';
import BudgetComparisonChart from '../../components/charts/BudgetComparisonChart';
import SpentBreakdownModal from '../../components/common/SpentBreakdownModal';
import DashboardOverview from './DashboardOverview';
import SiteProgressOverview from './SiteProgressOverview';
import RecentActivities from './RecentActivities';
import FinancialOverview from './FinancialOverview';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(() => getLocalDashboardStats());
  const [loading, setLoading] = useState(false);
  const [selectedProjectForSpend, setSelectedProjectForSpend] = useState(null);
  const glassContainerRef = useRef(null);
  const rafRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    const el = glassContainerRef.current;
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

  const loadStats = useCallback(async () => {
    setStats(getLocalDashboardStats());
    setLoading(true);
    try {
      const updated = await fetchDashboardStats(token);
      setStats(updated);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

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
      <div
        ref={glassContainerRef}
        className="main-view dashboard-glass"
        onPointerMove={handlePointerMove}
      >
      {/* Layered ambient light & aurora backdrop */}
      <div className="dashboard-glass-backdrop" aria-hidden="true">
        <span className="glass-blob glass-blob-1" />
        <span className="glass-blob glass-blob-2" />
        <span className="glass-blob glass-blob-3" />
        <span className="glass-blob glass-blob-4" />
        <span className="ambient-spotlight-layer" />
      </div>

      <div className="dashboard-hero-bar">
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem' }}>
            Construction Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time analytics, cost trends, and site operations</p>
        </div>
        <button onClick={loadStats} className="btn btn-secondary dashboard-sync-btn" style={{ display: 'flex', gap: 6 }}>
          <RefreshCw size={16} className={loading ? 'spin-anim' : ''} />
          <span>Sync Analytics</span>
        </button>
      </div>

      <DashboardOverview stats={stats} />

      {/* VISUAL GRAPH ROW 1: Monthly Expenditure Trend & Project Budget Comparison */}
      <div className="split-grid-analytics" style={{ marginTop: 8 }}>
        <ExpenditureTrendChart monthlyData={monthlyData} />
        <BudgetComparisonChart
          projectCompData={projectCompData}
          onSelectProjectForSpend={setSelectedProjectForSpend}
        />
      </div>

      {/* VISUAL GRAPH ROW 2: Active Sites Progress & Real-Time Log */}
      <div className="split-grid-analytics" style={{ marginTop: 16 }}>
        <SiteProgressOverview siteStats={stats.siteStats || []} />
        <RecentActivities />
      </div>

        {/* Company Owner Executive Dashboard Oversight Panel */}
        {user?.role === 'builder' && <FinancialOverview stats={stats} />}
      </div>

      {/* Spent Breakdown Modal (outside isolated glass stacking context) */}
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
