import React from 'react';
import { MapPin } from 'lucide-react';

const getSiteStatusClass = (status) => {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'active' || normalized === 'completed') return 'is-success';
  if (normalized === 'paused' || normalized === 'on-hold' || normalized === 'planning') return 'is-warning';
  if (normalized === 'delayed' || normalized === 'inactive') return 'is-danger';
  return 'is-info';
};

const SiteProgressOverview = ({ siteStats = [] }) => {
  const hasSites = Array.isArray(siteStats) && siteStats.length > 0;

  return (
    <section className="dash-panel" aria-label="Active sites progress">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <MapPin size={18} strokeWidth={1.85} aria-hidden="true" />
            Active Sites Progress
          </h2>
          <p className="dash-panel-subtitle">Task completion status across construction sites</p>
        </div>
        {hasSites && (
          <span className="dash-pill is-info">
            {siteStats.length} {siteStats.length === 1 ? 'Site' : 'Sites'}
          </span>
        )}
      </div>

      {hasSites ? (
        <div className="dash-site-list">
          {siteStats.map((site) => {
            const pct = Math.min(100, Math.max(0, Number(site.progressPercent ?? site.progress) || 0));
            return (
              <div key={site.siteId || site.id} className="dash-site-row">
                <div className="dash-site-top">
                  <div>
                    <div className="dash-site-name">{site.name}</div>
                    {site.projectName && (
                      <div className="dash-site-project">{site.projectName}</div>
                    )}
                  </div>
                  <span className={`dash-pill ${getSiteStatusClass(site.status)}`}>
                    {site.status || 'Unknown'}
                  </span>
                </div>
                <div className="dash-progress-track" aria-hidden="true">
                  <div
                    className={`dash-progress-fill ${pct >= 100 ? 'is-success' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="dash-site-meta">
                  <span>
                    {site.completedTasks} / {site.totalTasks} tasks completed
                  </span>
                  <span className="dash-site-pct">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="dash-empty">
          <MapPin size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No active site progress yet</p>
          <p className="dash-empty-desc">
            Add sites and assign tasks to track execution progress here.
          </p>
        </div>
      )}
    </section>
  );
};

export default SiteProgressOverview;
