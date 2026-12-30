import React, { useState } from 'react';
import { MapPin, UserCheck, CheckCircle2, PauseCircle, Activity } from 'lucide-react';

const SiteCard = ({
  site,
  projectName,
  engineerName,
  progressInfo,
  isAuthorized,
  onStatusChange
}) => {
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const normalizedStatus = String(site.status || 'active').toLowerCase();
  const isCompleted = normalizedStatus === 'completed';
  const isPaused = normalizedStatus === 'paused';

  const statusClass = isCompleted ? 'is-success' : isPaused ? 'is-warning' : 'is-copper';
  const StatusIcon = isCompleted ? CheckCircle2 : isPaused ? PauseCircle : Activity;

  const totalTasks = progressInfo?.total || 0;
  const completedTasks = progressInfo?.completed || 0;
  const progressPct = progressInfo?.percent || 0;

  const handleAction = async (nextStatus) => {
    setUpdatingStatus(nextStatus);
    try {
      await onStatusChange(site.id, nextStatus);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <article className="ops-card">
      <div className="ops-card-body">
        <div className="ops-card-head">
          <div className="ops-card-titles">
            <span className="ops-card-eyebrow" title={projectName}>
              {projectName}
            </span>
            <h3 className="ops-card-title">{site.name}</h3>
          </div>
          <span className={`dash-pill ${statusClass}`}>
            <StatusIcon size={12} strokeWidth={2} aria-hidden="true" />
            <span>{site.status || 'active'}</span>
          </span>
        </div>

        {/* Location & Supervisor */}
        <div className="ops-meta-list">
          <div className="ops-meta-row">
            <MapPin size={14} strokeWidth={1.85} aria-hidden="true" />
            <span className="ops-meta-text" title={site.address || 'Address not specified'}>
              {site.address || 'Address not specified'}
            </span>
          </div>
          <div className="ops-meta-row">
            <UserCheck size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>
              Supervisor: <strong>{engineerName}</strong>
            </span>
          </div>
        </div>

        {/* Task Progress Inset */}
        <div className="ops-inset">
          <div className="ops-inset-head">
            <span>Task Progress</span>
            <span style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {totalTasks > 0 ? `${progressPct}%` : '—'}
            </span>
          </div>
          <div className="dash-progress-track" aria-hidden="true">
            <div
              className={`dash-progress-fill ${progressPct >= 100 && totalTasks > 0 ? 'is-success' : ''}`}
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>
          <div className="ops-summary-sub">
            {totalTasks > 0
              ? `${completedTasks} of ${totalTasks} tasks completed`
              : 'No tasks assigned to this site yet'}
          </div>
        </div>
      </div>

      {/* Authorized Status Controls */}
      {isAuthorized && (
        <footer className="ops-card-footer" style={{ justifyContent: 'flex-end' }}>
          <div className="ops-card-actions">
            {normalizedStatus !== 'active' && (
              <button
                type="button"
                disabled={Boolean(updatingStatus)}
                onClick={() => handleAction('active')}
                className="dash-btn-outline"
              >
                {updatingStatus === 'active' ? 'Updating…' : 'Activate'}
              </button>
            )}
            {normalizedStatus !== 'paused' && normalizedStatus !== 'completed' && (
              <button
                type="button"
                disabled={Boolean(updatingStatus)}
                onClick={() => handleAction('paused')}
                className="dash-btn-outline"
              >
                {updatingStatus === 'paused' ? 'Updating…' : 'Pause'}
              </button>
            )}
            {normalizedStatus !== 'completed' && (
              <button
                type="button"
                disabled={Boolean(updatingStatus)}
                onClick={() => handleAction('completed')}
                className="dash-btn-copper"
                style={{ padding: '6px 12px', fontSize: 'var(--text-xs)' }}
              >
                {updatingStatus === 'completed' ? 'Updating…' : 'Complete'}
              </button>
            )}
          </div>
        </footer>
      )}
    </article>
  );
};

export default SiteCard;
