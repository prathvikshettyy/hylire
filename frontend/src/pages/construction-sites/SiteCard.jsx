import React from 'react';
import { MapPin, UserCheck } from 'lucide-react';

const SiteCard = ({ site, projectName, engineerName, isAuthorized, onStatusChange }) => {
  const badgeClass =
    site.status === 'completed'
      ? 'badge-success'
      : site.status === 'paused'
        ? 'badge-warning'
        : 'badge-info';

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
          <span
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--primary-color)',
              fontWeight: 700
            }}
          >
            {projectName}
          </span>
          <span className={`badge ${badgeClass}`}>{site.status}</span>
        </div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 8 }}>
          {site.name}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.825rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={14} style={{ color: 'var(--accent-color)' }} />
            <span>{site.address}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <UserCheck size={14} style={{ color: 'var(--secondary-color)' }} />
            <span>
              Supervisor: <strong>{engineerName}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Status toggles for Builders/Admins */}
      {isAuthorized && (
        <div
          style={{
            display: 'flex',
            gap: 8,
            borderTop: '1px solid var(--border-color)',
            paddingTop: 14,
            justifyContent: 'flex-end'
          }}
        >
          {site.status !== 'active' && (
            <button
              type="button"
              onClick={() => onStatusChange(site.id, 'active')}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.775rem' }}
            >
              Activate
            </button>
          )}
          {site.status !== 'paused' && site.status !== 'completed' && (
            <button
              type="button"
              onClick={() => onStatusChange(site.id, 'paused')}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.775rem' }}
            >
              Pause
            </button>
          )}
          {site.status !== 'completed' && (
            <button
              type="button"
              onClick={() => onStatusChange(site.id, 'completed')}
              className="btn btn-primary"
              style={{ padding: '6px 12px', fontSize: '0.775rem' }}
            >
              Complete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SiteCard;
