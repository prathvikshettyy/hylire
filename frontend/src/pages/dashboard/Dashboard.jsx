import React, { useEffect, useState, useCallback } from 'react';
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
            onClick={loadStats}
            disabled={loading}
            aria-busy={loading}
            className="dash-sync-btn"
          >
            <RefreshCw size={15} strokeWidth={2} className={loading ? 'spin-anim' : ''} aria-hidden="true" />
            <span>{loading ? 'Syncing…' : 'Sync Analytics'}</span>
          </button>
        </header>

        {/* SECTION 2: KPI Summary Row */}
        <DashboardOverview stats={stats} />

        {/* SECTION 3A: Monthly Expenditure Trend & Project Budget Comparison */}
        <div className="dash-grid-2">
          <ExpenditureTrendChart monthlyData={monthlyData} />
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

        {/* SECTION 4: Executive Financial Overview (Builder Only) */}
        {user?.role === 'builder' && <FinancialOverview stats={stats} />}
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
