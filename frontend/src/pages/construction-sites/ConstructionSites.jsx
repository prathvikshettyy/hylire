import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSites } from '../../hooks/useSites';
import { ADMIN_ROLES } from '../../utils/constants';
import CreateSite from './CreateSite';
import SiteCard from './SiteCard';

const ConstructionSites = () => {
  const { user } = useAuth();
  const { sites, projects, engineers, addSite, changeSiteStatus } = useSites();
  const [showAddForm, setShowAddForm] = useState(false);

  const isAuthorized = Boolean(user && ADMIN_ROLES.includes(user.role));

  const getProjectName = (pId) => {
    const proj = projects.find((p) => p.id === pId);
    return proj ? proj.name : 'Unknown Project';
  };

  const getEngineerName = (eId) => {
    const eng = engineers.find((e) => e.id === eId);
    return eng ? eng.fullName : 'Unassigned';
  };

  const handleCreate = async (payload) => {
    await addSite(payload);
    setShowAddForm(false);
  };

  return (
    <div className="main-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem' }}>
            Construction Sites
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Monitor safety, workforce and operational status per site</p>
        </div>
        {isAuthorized && (
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn btn-primary"
            style={{ display: 'flex', gap: 6 }}
          >
            <Plus size={16} />
            <span>{showAddForm ? 'View Sites' : 'Add Site'}</span>
          </button>
        )}
      </div>

      {showAddForm ? (
        <CreateSite
          projects={projects}
          engineers={engineers}
          onCreate={handleCreate}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
          {sites.map((site) => (
            <SiteCard
              key={site.id}
              site={site}
              projectName={getProjectName(site.projectId)}
              engineerName={getEngineerName(site.engineerId)}
              isAuthorized={isAuthorized}
              onStatusChange={changeSiteStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ConstructionSites;
