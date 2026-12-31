import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Search, X, HardHat, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSites } from '../../hooks/useSites';
import { getLocalStore } from '../../utils/localStore';
import { ADMIN_ROLES } from '../../utils/constants';
import CreateSite from './CreateSite';
import SiteCard from './SiteCard';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import SyncButton from '../../components/common/SyncButton';
import { CardGridSkeleton } from '../../components/common/Skeleton';

const SITE_STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'completed', label: 'Completed' }
];

const ConstructionSites = () => {
  const { user } = useAuth();
  const { sites, projects, engineers, loading, refreshSites, addSite, changeSiteStatus } = useSites();

  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [feedback, setFeedback] = useState('');
  const [syncing, setSyncing] = useState(false);

  const isAuthorized = Boolean(user && ADMIN_ROLES.includes(String(user.role || '').toLowerCase()));

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(''), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const getProjectName = (pId) => {
    const proj = projects.find((p) => p.id === pId);
    return proj ? proj.name : 'Unknown Project';
  };

  const getEngineerName = (eId) => {
    const eng = engineers.find((e) => e.id === eId);
    return eng ? eng.fullName : 'Unassigned';
  };

  // Read-only task progress per site (matches computeDashboardStats in localStore.js)
  const taskProgressBySite = useMemo(() => {
    let tasks = [];
    try {
      tasks = getLocalStore().tasks || [];
    } catch {
      tasks = [];
    }
    const map = {};
    sites.forEach((s) => {
      const siteTasks = tasks.filter((t) => t.siteId === s.id);
      const completed = siteTasks.filter(
        (t) => t.stage === 'completed' || t.status === 'done' || t.status === 'completed'
      ).length;
      const total = siteTasks.length;
      map[s.id] = {
        completed,
        total,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });
    return map;
  }, [sites]);

  const counts = useMemo(() => {
    const c = { all: sites.length, active: 0, paused: 0, completed: 0 };
    sites.forEach((s) => {
      const st = String(s.status || 'active').toLowerCase();
      if (st === 'paused') c.paused += 1;
      else if (st === 'completed') c.completed += 1;
      else c.active += 1;
    });
    return c;
  }, [sites]);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sites.filter((s) => {
      const st = String(s.status || 'active').toLowerCase();
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (projectFilter !== 'all' && s.projectId !== projectFilter) return false;
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.address || '').toLowerCase().includes(q) ||
        getProjectName(s.projectId).toLowerCase().includes(q) ||
        getEngineerName(s.engineerId).toLowerCase().includes(q)
      );
    });
  }, [sites, searchQuery, statusFilter, projectFilter, projects, engineers]);

  const handleCreate = async (payload) => {
    await addSite(payload);
    setShowAddForm(false);
    setFeedback(`Site "${payload.name}" added.`);
  };

  const handleStatusChange = async (siteId, status) => {
    await changeSiteStatus(siteId, status);
    const target = sites.find((s) => s.id === siteId);
    setFeedback(`Site "${target?.name || 'Site'}" marked as ${status}.`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setProjectFilter('all');
  };

  return (
    <div className="main-view ops-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Field Operations</span>
          <h1 className="dash-title">Construction Sites</h1>
          <p className="dash-subtitle">
            Monitor operational status, assigned supervisors, locations, and task progress across sites.
          </p>
        </div>

        <div className="ops-header-actions">
          <SyncButton
            onSync={refreshSites}
            loading={loading}
            label="Sync"
            onSyncStateChange={(st) => setSyncing(st === 'syncing')}
          />

          {isAuthorized && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="dash-btn-copper"
              style={{ minHeight: 39, padding: '0 16px' }}
            >
              {showAddForm ? (
                <span>Back to Sites</span>
              ) : (
                <>
                  <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>Add Site</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {(syncing || (loading && sites.length > 0)) && <div className="hl-linear-bar" aria-hidden="true" />}

      {/* Success Banner */}
      {feedback && (
        <div className="ops-banner is-success" role="status">
          <span className="ops-banner-main">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{feedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="ops-banner-close"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Site Summary */}
      {!showAddForm && (
        <section className="ops-summary-grid" aria-label="Construction sites overview">
          <div className="ops-summary-card">
            <span className="ops-summary-label">Total Sites</span>
            <span className="ops-summary-value is-copper"><AnimatedNumber value={counts.all} /></span>
            <span className="ops-summary-sub">Across {projects.length} {projects.length === 1 ? 'project' : 'projects'}</span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Active Sites</span>
            <span className="ops-summary-value"><AnimatedNumber value={counts.active} /></span>
            <span className="ops-summary-sub">Currently in operation</span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Paused</span>
            <span className="ops-summary-value"><AnimatedNumber value={counts.paused} /></span>
            <span className="ops-summary-sub">Temporarily on hold</span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Completed</span>
            <span className="ops-summary-value"><AnimatedNumber value={counts.completed} /></span>
            <span className="ops-summary-sub">Handed over or closed</span>
          </div>
        </section>
      )}

      {showAddForm ? (
        <CreateSite
          projects={projects}
          engineers={engineers}
          onCreate={handleCreate}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <>
          {/* Search & Filters */}
          <div className="ops-toolbar">
            <div className="ops-search-wrap">
              <Search size={15} className="ops-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="ops-search-input"
                placeholder="Search sites, locations, projects, or supervisors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search construction sites"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ops-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="ops-filters">
              <select
                className="ops-select-compact"
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
              >
                <option value="all">All Projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <div className="ops-filter-tabs" role="tablist" aria-label="Filter sites by status">
                {SITE_STATUS_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab.key}
                    className={`ops-filter-tab ${statusFilter === tab.key ? 'is-active' : ''}`}
                    onClick={() => setStatusFilter(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="ops-filter-count">{counts[tab.key]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ops-results-meta">
            <span>
              Showing {filteredSites.length} of {sites.length}{' '}
              {sites.length === 1 ? 'site' : 'sites'}
            </span>
            {(searchQuery || statusFilter !== 'all' || projectFilter !== 'all') && (
              <button type="button" className="dash-btn-outline" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          {loading && sites.length === 0 ? (
            <CardGridSkeleton count={4} className="ops-grid-sites" />
          ) : filteredSites.length > 0 ? (
            <div className="ops-grid-sites">
              {filteredSites.map((site) => (
                <SiteCard
                  key={site.id}
                  site={site}
                  projectName={getProjectName(site.projectId)}
                  engineerName={getEngineerName(site.engineerId)}
                  progressInfo={taskProgressBySite[site.id]}
                  isAuthorized={isAuthorized}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          ) : (
            <div className="ops-empty">
              <HardHat size={34} strokeWidth={1.5} aria-hidden="true" />
              <h2 className="ops-empty-title">
                {sites.length === 0 ? 'No construction sites added yet' : 'No matching sites'}
              </h2>
              <p className="ops-empty-desc">
                {sites.length === 0
                  ? 'Add a construction site linked to a project to assign supervisors and track progress.'
                  : 'Try adjusting your search query, project filter, or status selection.'}
              </p>
              {sites.length === 0 && isAuthorized ? (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="dash-btn-copper"
                >
                  <Plus size={15} strokeWidth={2} aria-hidden="true" />
                  <span>Add Site</span>
                </button>
              ) : (
                <button type="button" onClick={clearFilters} className="dash-btn-outline">
                  Clear filters
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ConstructionSites;
