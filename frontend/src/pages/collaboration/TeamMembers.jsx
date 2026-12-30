import React, { useMemo } from 'react';
import { Users, Hash, ShieldAlert } from 'lucide-react';
import { getLocalStore } from '../../utils/localStore';
import { getInitials } from '../../utils/formatters';

const TeamMembers = ({ projects = [], selectedProjectId, onSelectProject }) => {
  const members = useMemo(() => {
    try {
      return (getLocalStore().users || []).filter((u) => u && u.fullName);
    } catch {
      return [];
    }
  }, []);

  return (
    <aside className="col-aside" aria-label="Channels and team directory">
      {/* Project Channels Quick Switcher */}
      {projects.length > 0 && (
        <section className="doc-panel" style={{ padding: 16 }}>
          <div className="est-panel-head" style={{ paddingBottom: 10 }}>
            <h2 className="est-panel-title" style={{ fontSize: 'var(--text-sm)' }}>
              <Hash size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Project Channels</span>
            </h2>
            <span className="est-tab-count">{projects.length}</span>
          </div>

          <div className="col-channel-list" role="navigation" aria-label="Project channels">
            {projects.map((p) => {
              const isActive = p.id === selectedProjectId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject && onSelectProject(p.id)}
                  className={`col-channel-btn ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <Hash size={13} strokeWidth={2} aria-hidden="true" />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Channel Members (from existing workspace user directory) */}
      <section className="doc-panel" style={{ padding: 16 }}>
        <div className="est-panel-head" style={{ paddingBottom: 10 }}>
          <h2 className="est-panel-title" style={{ fontSize: 'var(--text-sm)' }}>
            <Users size={15} strokeWidth={1.85} aria-hidden="true" />
            <span>Team Directory</span>
          </h2>
          <span className="est-tab-count">{members.length}</span>
        </div>

        {members.length === 0 ? (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: 0 }}>
            No team profiles available in the local directory.
          </p>
        ) : (
          <div className="col-member-list">
            {members.map((member) => (
              <div key={member.id} className="col-member-row">
                <span className="col-avatar" aria-hidden="true">
                  {getInitials(member.fullName || member.email)}
                </span>
                <div className="col-member-info">
                  <span className="col-member-name">{member.fullName}</span>
                  <span className="col-member-role">{member.role || 'member'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safety Notice */}
      <section className="doc-panel col-safety-card" style={{ padding: 16 }}>
        <div className="est-panel-title" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-warning)' }}>
          <ShieldAlert size={15} strokeWidth={1.85} style={{ color: 'var(--color-warning)' }} aria-hidden="true" />
          <span>Safety Notice</span>
        </div>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-normal)', margin: 0 }}>
          Post daily clearance updates before structural concreting or masonry work. Ensure high-visibility PPE at all active sites.
        </p>
      </section>
    </aside>
  );
};

export default TeamMembers;
