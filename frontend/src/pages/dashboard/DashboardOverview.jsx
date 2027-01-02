import React from 'react';
import { Building2, MapPin, CheckSquare, Wallet, IndianRupee } from 'lucide-react';
import { formatCompactCurrency } from '../../utils/formatters';
import AnimatedNumber from '../../components/common/AnimatedNumber';

const DashboardOverview = ({ stats }) => {
  const totalTasks = Number(stats.totalTasks) || 0;
  const completedTasks = Number(stats.completedTasks) || 0;
  const taskPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalBudget = Number(stats.totalBudget) || 0;
  const totalSpent = Number(stats.totalSpent) || 0;
  const utilization = Number(stats.budgetUtilizationPercent) || 0;
  const isOverBudget = totalSpent > totalBudget && totalBudget > 0;
  const isHighSpend = !isOverBudget && utilization >= 85;

  const spendBarClass = isOverBudget
    ? 'is-danger'
    : isHighSpend
      ? 'is-warning'
      : 'is-copper';

  const spendIconClass = isOverBudget
    ? 'is-danger'
    : isHighSpend
      ? 'is-warning'
      : 'is-copper';

  return (
    <section className="dash-kpi-grid" aria-label="Key performance indicators">
      <div className="dash-kpi-card">
        <div className="dash-kpi-top">
          <span className="dash-kpi-label">Total Projects</span>
          <span className="dash-kpi-icon is-copper" aria-hidden="true">
            <Building2 size={16} strokeWidth={1.85} />
          </span>
        </div>
        <div className="dash-kpi-value"><AnimatedNumber value={Number(stats.totalProjects) || 0} /></div>
        <div className="dash-kpi-foot">
          <div className="dash-kpi-meta">
            <span>Active portfolio</span>
          </div>
        </div>
      </div>

      <div className="dash-kpi-card">
        <div className="dash-kpi-top">
          <span className="dash-kpi-label">Active Sites</span>
          <span className="dash-kpi-icon" aria-hidden="true">
            <MapPin size={16} strokeWidth={1.85} />
          </span>
        </div>
        <div className="dash-kpi-value"><AnimatedNumber value={Number(stats.activeSites) || 0} /></div>
        <div className="dash-kpi-foot">
          <div className="dash-kpi-meta">
            <span>Field locations</span>
          </div>
        </div>
      </div>

      <div className="dash-kpi-card">
        <div className="dash-kpi-top">
          <span className="dash-kpi-label">Tasks Completed</span>
          <span className="dash-kpi-icon is-success" aria-hidden="true">
            <CheckSquare size={16} strokeWidth={1.85} />
          </span>
        </div>
        <div className="dash-kpi-value"><AnimatedNumber value={taskPercentage} formatter={(v) => `${Math.round(v)}%`} /></div>
        <div className="dash-kpi-foot">
          <div className="dash-progress-track" aria-hidden="true">
            <div
              className="dash-progress-fill is-success"
              style={{ width: `${Math.min(100, Math.max(0, taskPercentage))}%` }}
            />
          </div>
          <div className="dash-kpi-meta">
            <span>
              {completedTasks} of {totalTasks} completed
            </span>
          </div>
        </div>
      </div>

      <div className="dash-kpi-card">
        <div className="dash-kpi-top">
          <span className="dash-kpi-label">Total Budget Allocated</span>
          <span className="dash-kpi-icon" aria-hidden="true">
            <Wallet size={16} strokeWidth={1.85} />
          </span>
        </div>
        <div className="dash-kpi-value">
          <AnimatedNumber value={totalBudget} formatter={(v) => formatCompactCurrency(v)} />
        </div>
        <div className="dash-kpi-foot">
          <div className="dash-kpi-meta">
            <span>₹{totalBudget.toLocaleString('en-IN')} authorized</span>
          </div>
        </div>
      </div>

      <div className={`dash-kpi-card ${isOverBudget ? 'is-danger' : ''}`}>
        <div className="dash-kpi-top">
          <span className="dash-kpi-label">Total Budget Spent</span>
          <span className={`dash-kpi-icon ${spendIconClass}`} aria-hidden="true">
            <IndianRupee size={16} strokeWidth={1.85} />
          </span>
        </div>
        <div className={`dash-kpi-value ${isOverBudget ? 'is-danger' : ''}`}>
          <AnimatedNumber value={totalSpent} formatter={(v) => formatCompactCurrency(v)} />
        </div>
        <div className="dash-kpi-foot">
          <div className="dash-progress-track" aria-hidden="true">
            <div
              className={`dash-progress-fill ${spendBarClass}`}
              style={{ width: `${Math.min(100, Math.max(0, utilization))}%` }}
            />
          </div>
          <div className={`dash-kpi-meta ${isOverBudget ? 'is-danger' : ''}`}>
            <span>{utilization}% utilized</span>
            {isOverBudget && <span>Over budget</span>}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardOverview;
