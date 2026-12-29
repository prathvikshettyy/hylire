import React from 'react';
import { Building, MapPin, CheckCircle, IndianRupee } from 'lucide-react';
import { formatCompactCurrency } from '../../utils/formatters';

const DashboardOverview = ({ stats }) => {
  const totalTasks = Number(stats.totalTasks) || 0;
  const completedTasks = Number(stats.completedTasks) || 0;
  const taskPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalBudget = Number(stats.totalBudget) || 0;
  const totalSpent = Number(stats.totalSpent) || 0;
  const isOverBudget = totalSpent > totalBudget && totalBudget > 0;

  return (
    <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      <div className="card stat-card">
        <div className="stat-icon" style={{ color: 'var(--primary-color)', background: 'var(--primary-glow)' }}>
          <Building size={24} />
        </div>
        <div className="stat-info">
          <span className="value stat-value">{stats.totalProjects}</span>
          <span className="stat-label">Total Projects</span>
        </div>
      </div>

      <div className="card stat-card">
        <div className="stat-icon" style={{ color: 'var(--accent-color)', background: 'var(--accent-glow)' }}>
          <MapPin size={24} />
        </div>
        <div className="stat-info">
          <span className="value stat-value">{stats.activeSites}</span>
          <span className="stat-label">Active Sites</span>
        </div>
      </div>

      <div className="card stat-card">
        <div className="stat-icon" style={{ color: 'var(--color-success)', background: 'var(--color-success-bg)' }}>
          <CheckCircle size={24} />
        </div>
        <div className="stat-info">
          <span className="value stat-value">{taskPercentage}%</span>
          <span className="stat-label">
            Tasks Done ({completedTasks}/{totalTasks})
          </span>
        </div>
      </div>

      <div className="card stat-card">
        <div className="stat-icon" style={{ color: 'var(--ink)', background: 'var(--soft)' }}>
          <IndianRupee size={24} />
        </div>
        <div className="stat-info">
          <span className="value stat-value">₹{(totalBudget / 10000000).toFixed(2)} Cr</span>
          <span className="stat-label">Total Budget Allocated</span>
        </div>
      </div>

      <div
        className="card stat-card"
        style={{ border: isOverBudget ? '2px solid var(--danger)' : undefined }}
      >
        <div
          className="stat-icon"
          style={{
            color: isOverBudget ? 'var(--danger)' : 'var(--hi-vis-text)',
            background: isOverBudget ? 'var(--soft)' : 'var(--hi-vis)'
          }}
        >
          <IndianRupee size={24} />
        </div>
        <div className="stat-info">
          <span className="value stat-value" style={{ color: isOverBudget ? 'var(--danger)' : undefined }}>
            {formatCompactCurrency(totalSpent)}
          </span>
          <span className="stat-label">Total Budget Spent ({stats.budgetUtilizationPercent || 0}%)</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
