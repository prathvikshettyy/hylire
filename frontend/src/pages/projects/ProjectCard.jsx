import React from 'react';
import {
  Calendar,
  MapPin,
  Trash2,
  CheckCircle2,
  Clock,
  Activity,
  Receipt,
  Edit3,
  FolderOpen
} from 'lucide-react';
import { getProjectSpentDetails } from '../../services/projectService';

const ProjectCard = ({ project, siteInfo, isAuthorized, onOpen, onViewSpend, onEdit, onDelete }) => {
  const normalizedStatus = String(project.status || 'active').toLowerCase();
  const isCompleted = normalizedStatus === 'completed';
  const isPlanning = normalizedStatus === 'planning';

  const statusClass = isCompleted ? 'is-success' : isPlanning ? 'is-warning' : 'is-copper';
  const StatusIcon = isCompleted ? CheckCircle2 : isPlanning ? Clock : Activity;

  const details = getProjectSpentDetails(project.id);
  const isOverBudget = details.spent > details.allocated && details.allocated > 0;
  const progressPercent = details.percent;

  const locationLabel = siteInfo?.primaryAddress
    ? `${siteInfo.primaryAddress}${siteInfo.count > 1 ? ` · ${siteInfo.count} sites` : ''}`
    : siteInfo?.count
      ? `${siteInfo.count} linked ${siteInfo.count === 1 ? 'site' : 'sites'}`
      : 'No site location linked';

  const handleOpen = () => {
    if (onOpen) onOpen(project);
  };

  return (
    <article
      className={`ops-card ops-card-clickable ${isOverBudget ? 'is-danger' : ''}`}
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleOpen();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open project ${project.name} to view tasks, documents, and estimations`}
    >
      <div className="ops-card-body">
        <div className="ops-card-head">
          <div className="ops-card-titles">
            <h3 className="ops-card-title">{project.name}</h3>
          </div>
          <span className={`dash-pill ${statusClass}`}>
            <StatusIcon size={12} strokeWidth={2} aria-hidden="true" />
            <span>{project.status || 'active'}</span>
          </span>
        </div>

        {project.description && <p className="ops-card-desc">{project.description}</p>}

        {/* Budget & Utilization Inset */}
        <div className="ops-inset">
          <div className="ops-inset-head">
            <span>Budget &amp; Expenditure</span>
            <span className={`dash-pill ${isOverBudget ? 'is-danger' : progressPercent > 85 ? 'is-warning' : 'is-info'}`}>
              {isOverBudget
                ? `Over by ₹${(details.spent - details.allocated).toLocaleString('en-IN')}`
                : `${progressPercent}% utilised`}
            </span>
          </div>

          <div className="dash-progress-track is-md" aria-hidden="true">
            {isOverBudget ? (
              <div style={{ display: 'flex', width: '100%', height: '100%' }}>
                <div style={{ width: '70%', height: '100%', backgroundColor: 'var(--color-info)' }} />
                <div className="hazard-stripe" style={{ width: '30%', height: '100%' }} />
              </div>
            ) : (
              <div
                className={`dash-progress-fill ${progressPercent > 85 ? 'is-warning' : 'is-success'}`}
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            )}
          </div>

          <div className="ops-metrics-3">
            <div className="ops-metric-cell">
              <span className="ops-metric-k">Allocated</span>
              <span className="ops-metric-v">₹{(details.allocated / 100000).toFixed(1)}L</span>
            </div>
            <div className={`ops-metric-cell ${isOverBudget ? 'is-danger' : ''}`}>
              <span className="ops-metric-k" style={isOverBudget ? { color: 'var(--color-error)' } : undefined}>
                Spent
              </span>
              <span className={`ops-metric-v ${isOverBudget ? 'is-danger' : ''}`}>
                ₹{(details.spent / 100000).toFixed(1)}L
              </span>
            </div>
            <div className="ops-metric-cell">
              <span className="ops-metric-k">Remaining</span>
              <span className="ops-metric-v">₹{(details.remaining / 100000).toFixed(1)}L</span>
            </div>
          </div>
        </div>

        {/* Location & Timeline Metadata */}
        <div className="ops-meta-list">
          <div className="ops-meta-row">
            <MapPin size={14} strokeWidth={1.85} aria-hidden="true" />
            <span className="ops-meta-text" title={locationLabel}>
              {locationLabel}
            </span>
          </div>
          <div className="ops-meta-row">
            <Calendar size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>
              {project.startDate || 'Start N/A'} — {project.endDate || 'End N/A'}
            </span>
          </div>
        </div>
      </div>

      <footer className="ops-card-footer" onClick={(e) => e.stopPropagation()}>
        <div className="ops-card-actions">
          <button
            type="button"
            onClick={handleOpen}
            className="dash-btn-outline"
          >
            <FolderOpen size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Open</span>
          </button>
          <button
            type="button"
            onClick={() => onViewSpend(project)}
            className="dash-btn-outline"
          >
            <Receipt size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Breakdown</span>
          </button>
        </div>

        {isAuthorized && (
          <div className="ops-card-actions">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="dash-btn-outline"
              aria-label={`Edit ${project.name}`}
            >
              <Edit3 size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="ops-btn-danger-ghost"
              aria-label={`Delete ${project.name}`}
            >
              <Trash2 size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </footer>
    </article>
  );
};

export default ProjectCard;
