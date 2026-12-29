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
    <div className="main-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem' }}>
            Construction Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time analytics, cost trends, and site operations</p>
        </div>
        <button onClick={loadStats} className="btn btn-secondary" style={{ display: 'flex', gap: 6 }}>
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

      {/* Spent Breakdown Modal */}
      {selectedProjectForSpend && (
        <SpentBreakdownModal
          project={selectedProjectForSpend}
          onClose={() => setSelectedProjectForSpend(null)}
          onExpenseAdded={() => setStats(getLocalDashboardStats())}
        />
      )}
    </div>
  );
};

export default Dashboard;
