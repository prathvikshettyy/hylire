import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Wallet, IndianRupee, ShieldCheck, UserPlus } from 'lucide-react';
import { formatCompactCurrency } from '../../utils/formatters';
import AnimatedNumber from '../../components/common/AnimatedNumber';

const FinancialOverview = ({ stats, showProvisioning = true }) => {
  const totalSpentFromProjects =
    stats.projectComparison && stats.projectComparison.length > 0
      ? ((stats.projectComparison.reduce((acc, p) => acc + p.spent, 0) || 0) * 100000).toLocaleString('en-IN')
      : '0';

  const totalBudget = Number(stats.totalBudget) || 0;
  const totalSpent = Number(stats.totalSpent) || 0;
  const remainingBudget =
    stats.remainingBudget !== undefined
      ? Number(stats.remainingBudget) || 0
      : Math.max(0, totalBudget - totalSpent);
  const utilization = Number(stats.budgetUtilizationPercent) || 0;
  const isOverBudget = totalSpent > totalBudget && totalBudget > 0;
  const isHighSpend = !isOverBudget && utilization >= 85;
  const overrunAmount = isOverBudget ? totalSpent - totalBudget : 0;

  const statusPillClass = isOverBudget
    ? 'is-danger'
    : isHighSpend
      ? 'is-warning'
      : totalBudget > 0
        ? 'is-success'
        : 'is-info';

  const statusLabel = isOverBudget
    ? 'Over Budget'
    : isHighSpend
      ? 'High Utilization'
      : totalBudget > 0
        ? 'Within Budget'
        : 'No Budget Set';

  const barClass = isOverBudget
    ? 'is-danger'
    : isHighSpend
      ? 'is-warning'
      : 'is-copper';

  const projectCount = Number(stats.totalProjects) || 0;
  const completedTasks = Number(stats.completedTasks) || 0;
  const totalTasks = Number(stats.totalTasks) || 0;

  return (
    <section className="dash-panel dash-financial" aria-label="Financial overview">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <Landmark size={18} strokeWidth={1.85} className="is-copper" aria-hidden="true" />
            Financial Overview
          </h2>
          <p className="dash-panel-subtitle">
            {showProvisioning
              ? 'Executive summary of portfolio budget allocation, recorded expenditure, and account provisioning.'
              : 'Executive summary of portfolio budget allocation and recorded expenditure.'}
          </p>
        </div>
        <span className={`dash-pill ${statusPillClass}`}>{statusLabel}</span>
      </div>

      {/* Portfolio Utilization Summary Strip */}
      <div className="dash-fin-summary">
        <div className="dash-fin-summary-top">
          <span className="dash-fin-summary-label">Portfolio Budget Utilization</span>
          <span className={`dash-fin-summary-pct ${isOverBudget ? 'is-danger' : ''}`}>
            <AnimatedNumber value={utilization} formatter={(v) => `${Math.round(v)}%`} />
          </span>
        </div>
        <div className="dash-progress-track is-lg" aria-hidden="true">
          <div
            className={`dash-progress-fill ${barClass}`}
            style={{ width: `${Math.min(100, Math.max(0, utilization))}%` }}
          />
        </div>
        <div className="dash-fin-summary-foot">
          <span>
            Allocated: <strong>₹{totalBudget.toLocaleString('en-IN')}</strong>
          </span>
          <span>
            Recorded Spend: <strong>₹{totalSpent.toLocaleString('en-IN')}</strong>
          </span>
          <span>
            Tasks Completed: <strong>{completedTasks} / {totalTasks}</strong>
          </span>
        </div>
      </div>

      {/* Executive Breakdown Cards */}
      <div className={`dash-fin-grid${!showProvisioning ? ' is-cols-3' : ''}`}>
        <div className="dash-fin-card">
          <div className="dash-fin-card-top">
            <span className="dash-fin-card-label">
              <Wallet size={14} strokeWidth={1.85} aria-hidden="true" />
              Allocated Capital
            </span>
          </div>
          <div className="dash-fin-card-value"><AnimatedNumber value={totalBudget} formatter={(v) => formatCompactCurrency(v)} /></div>
          <p className="dash-fin-card-desc">
            Combined budget across {projectCount} {projectCount === 1 ? 'project' : 'projects'}.
          </p>
        </div>

        <div className="dash-fin-card">
          <div className="dash-fin-card-top">
            <span className="dash-fin-card-label">
              <IndianRupee size={14} strokeWidth={1.85} aria-hidden="true" />
              Actual Expenditure
            </span>
            <span className={`dash-pill ${isOverBudget ? 'is-danger' : 'is-info'}`}>
              <AnimatedNumber value={utilization} formatter={(v) => `${Math.round(v)}%`} />
            </span>
          </div>
          <div className={`dash-fin-card-value ${isOverBudget ? 'is-danger' : ''}`}>
            <AnimatedNumber value={totalSpent} formatter={(v) => formatCompactCurrency(v)} />
          </div>
          <p className="dash-fin-card-desc">
            Project records total ₹{totalSpentFromProjects} across active budgets.
          </p>
        </div>

        <div className="dash-fin-card">
          <div className="dash-fin-card-top">
            <span className="dash-fin-card-label">
              <ShieldCheck size={14} strokeWidth={1.85} aria-hidden="true" />
              {isOverBudget ? 'Budget Variance' : 'Remaining Capacity'}
            </span>
            <span className={`dash-pill ${isOverBudget ? 'is-danger' : 'is-success'}`}>
              {isOverBudget ? 'Alert' : 'Available'}
            </span>
          </div>
          <div className={`dash-fin-card-value ${isOverBudget ? 'is-danger' : 'is-success'}`}>
            <AnimatedNumber value={isOverBudget ? overrunAmount : remainingBudget} formatter={(v) => formatCompactCurrency(v)} />
          </div>
          <p className="dash-fin-card-desc">
            {isOverBudget
              ? 'Total recorded expenditure exceeds authorized portfolio budget.'
              : 'Unallocated headroom remaining across current projects.'}
          </p>
        </div>

        {showProvisioning && (
          <div className="dash-fin-card is-accent">
            <div>
              <div className="dash-fin-card-top" style={{ marginBottom: 8 }}>
                <span className="dash-fin-card-label">
                  <UserPlus size={14} strokeWidth={1.85} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
                  Account Provisioning
                </span>
                <span className="dash-pill is-copper">Builder</span>
              </div>
              <div className="dash-fin-card-value" style={{ fontSize: '1.1rem', marginBottom: 6 }}>
                Team &amp; Client Access
              </div>
              <p className="dash-fin-card-desc">
                Register accounts for Engineers, Contractors, Workers, and Clients.
              </p>
            </div>
            <Link to="/register" className="dash-btn-copper" style={{ width: '100%' }}>
              <UserPlus size={14} strokeWidth={2} aria-hidden="true" />
              <span>Create User Account</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default FinancialOverview;
