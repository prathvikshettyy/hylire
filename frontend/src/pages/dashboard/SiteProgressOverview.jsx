import React from 'react';
import { MapPin } from 'lucide-react';

const SiteProgressOverview = ({ siteStats = [] }) => {
  return (
    <div className="card">
      <h2 className="card-title">
        <MapPin size={18} /> Active Sites Progress
      </h2>
      {Array.isArray(siteStats) && siteStats.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 12 }}>
          {siteStats.map((site) => (
            <div key={site.siteId || site.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{site.name}</span>
                <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                  {site.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>
                  Tasks: {site.completedTasks} / {site.totalTasks} completed
                </span>
                <span>{site.progressPercent ?? site.progress ?? 0}%</span>
              </div>
              <div style={{ width: '100%', height: 6, background: 'var(--bg-subtle)', borderRadius: 3, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${site.progressPercent ?? site.progress ?? 0}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--primary-color), var(--accent-color))',
                    borderRadius: 3
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 140,
            color: 'var(--text-dim)',
            textAlign: 'center',
            marginTop: 12
          }}
        >
          <MapPin size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <p style={{ fontSize: '0.85rem' }}>No active site task progress logged.</p>
        </div>
      )}
    </div>
  );
};

export default SiteProgressOverview;
