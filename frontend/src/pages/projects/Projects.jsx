import React, { useState, useMemo, useEffect } from 'react';
import { Plus, RefreshCw, Search, X, FolderKanban, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProjects } from '../../hooks/useProjects';
import { getProjectSpentDetails } from '../../services/projectService';
import { getLocalStore } from '../../utils/localStore';
import { formatCompactCurrency } from '../../utils/formatters';
import { ADMIN_ROLES } from '../../utils/constants';
import SpentBreakdownModal from '../../components/common/SpentBreakdownModal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import CreateProject from './CreateProject';
import EditProjectModal from './EditProjectModal';
import ProjectCard from './ProjectCard';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'planning', label: 'Planning' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' }
];

const Projects = () => {
  const { user } = useAuth();
  const { projects, clients, loading, refreshProjects, addProject, editProject, removeProject } =
    useProjects();

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedProjectForSpend, setSelectedProjectForSpend] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedback, setFeedback] = useState('');

  const isAuthorized = Boolean(user && ADMIN_ROLES.includes(user.role));

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(''), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const allSites = useMemo(() => {
    try {
      return getLocalStore().sites || [];
    } catch {
      return [];
    }
  }, [projects]);

  const siteInfoByProject = useMemo(() => {
    const map = {};
    allSites.forEach((s) => {
      if (!s.projectId) return;
      if (!map[s.projectId]) {
        map[s.projectId] = { count: 0, primaryAddress: s.address || s.name || '' };
      }
      map[s.projectId].count += 1;
      if (!map[s.projectId].primaryAddress && s.address) {
        map[s.projectId].primaryAddress = s.address;
      }
    });
    return map;
  }, [allSites]);

  const summary = useMemo(() => {
    let totalAllocated = 0;
    let totalSpent = 0;
    const counts = { all: projects.length, planning: 0, active: 0, completed: 0 };

    projects.forEach((p) => {
      const st = String(p.status || 'active').toLowerCase();
      if (st === 'planning') counts.planning += 1;
      else if (st === 'completed') counts.completed += 1;
      else counts.active += 1;

      const d = getProjectSpentDetails(p.id);
      totalAllocated += Number(d.allocated) || 0;
      totalSpent += Number(d.spent) || 0;
    });

    const utilization = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;
    return {
      totalAllocated,
      totalSpent,
      utilization,
      isOver: totalSpent > totalAllocated && totalAllocated > 0,
      counts
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const st = String(p.status || 'active').toLowerCase();
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      const siteInfo = siteInfoByProject[p.id];
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q) ||
        String(siteInfo?.primaryAddress || '').toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, statusFilter, siteInfoByProject]);

  const handleCreate = async (payload) => {
    await addProject(payload);
    setShowAddForm(false);
    setFeedback(`Project "${payload.name}" created.`);
  };

  const handleUpdate = async (projectId, payload) => {
    await editProject(projectId, payload);
    setEditingProject(null);
    setFeedback(`Project "${payload.name}" updated.`);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    const deletedName = projectToDelete.name;
    await removeProject(projectToDelete.id);
    setProjectToDelete(null);
    setFeedback(`Project "${deletedName}" deleted.`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  return (
    <div className="main-view ops-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Portfolio Operations</span>
          <h1 className="dash-title">Projects Portfolio</h1>
          <p className="dash-subtitle">
            Capital allocation, expenditure tracking, schedules, and linked site locations.
          </p>
        </div>

        <div className="ops-header-actions">
          <button
            type="button"
            onClick={refreshProjects}
            disabled={loading}
            aria-busy={loading}
            className="dash-sync-btn"
          >
            <RefreshCw size={15} strokeWidth={2} className={loading ? 'spin-anim' : ''} aria-hidden="true" />
            <span>{loading ? 'Syncing…' : 'Sync'}</span>
          </button>

          {isAuthorized && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="dash-btn-copper"
              style={{ minHeight: 39, padding: '0 16px' }}
            >
              {showAddForm ? (
                <>
                  <span>Back to Projects</span>
                </>
              ) : (
                <>
                  <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>New Project</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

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

      {/* Portfolio Summary */}
      {!showAddForm && (
        <section className="ops-summary-grid" aria-label="Projects overview">
          <div className="ops-summary-card">
            <span className="ops-summary-label">Total Projects</span>
            <span className="ops-summary-value is-copper">{summary.counts.all}</span>
            <span className="ops-summary-sub">
              {summary.counts.completed} completed
            </span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Active &amp; Planning</span>
            <span className="ops-summary-value">{summary.counts.active + summary.counts.planning}</span>
            <span className="ops-summary-sub">
              {summary.counts.active} active · {summary.counts.planning} planning
            </span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Total Budget Allocated</span>
            <span className="ops-summary-value">{formatCompactCurrency(summary.totalAllocated)}</span>
            <span className="ops-summary-sub">Authorized portfolio capital</span>
          </div>
          <div className="ops-summary-card">
            <span className="ops-summary-label">Total Recorded Spend</span>
            <span className={`ops-summary-value ${summary.isOver ? 'is-danger' : ''}`}>
              {formatCompactCurrency(summary.totalSpent)}
            </span>
            <span className="ops-summary-sub">
              {summary.utilization}% utilized{summary.isOver ? ' · Over budget' : ''}
            </span>
          </div>
        </section>
      )}

      {showAddForm ? (
        <CreateProject
          clients={clients}
          onCreate={handleCreate}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <>
          {/* Search & Status Filters */}
          <div className="ops-toolbar">
            <div className="ops-search-wrap">
              <Search size={15} className="ops-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="ops-search-input"
                placeholder="Search projects by name, scope, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search projects"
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
              <div className="ops-filter-tabs" role="tablist" aria-label="Filter projects by status">
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab.key}
                    className={`ops-filter-tab ${statusFilter === tab.key ? 'is-active' : ''}`}
                    onClick={() => setStatusFilter(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="ops-filter-count">{summary.counts[tab.key]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ops-results-meta">
            <span>
              Showing {filteredProjects.length} of {projects.length}{' '}
              {projects.length === 1 ? 'project' : 'projects'}
            </span>
            {(searchQuery || statusFilter !== 'all') && (
              <button type="button" className="dash-btn-outline" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          {filteredProjects.length > 0 ? (
            <div className="ops-grid">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  siteInfo={siteInfoByProject[project.id]}
                  isAuthorized={isAuthorized}
                  onViewSpend={setSelectedProjectForSpend}
                  onEdit={setEditingProject}
                  onDelete={setProjectToDelete}
                />
              ))}
            </div>
          ) : (
            <div className="ops-empty">
              <FolderKanban size={34} strokeWidth={1.5} aria-hidden="true" />
              <h2 className="ops-empty-title">
                {projects.length === 0 ? 'No projects created yet' : 'No matching projects'}
              </h2>
              <p className="ops-empty-desc">
                {projects.length === 0
                  ? 'Create your first project to start tracking budgets, sites, schedules, and expenditure.'
                  : 'Try adjusting your search keywords or switching the status filter.'}
              </p>
              {projects.length === 0 && isAuthorized ? (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="dash-btn-copper"
                >
                  <Plus size={15} strokeWidth={2} aria-hidden="true" />
                  <span>New Project</span>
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

      {/* Edit Project Modal */}
      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onSave={handleUpdate}
          onClose={() => setEditingProject(null)}
        />
      )}

      {/* Detailed Budget Spent & Expense Recording Modal */}
      {selectedProjectForSpend && (
        <SpentBreakdownModal
          project={selectedProjectForSpend}
          onClose={() => setSelectedProjectForSpend(null)}
          onExpenseAdded={refreshProjects}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(projectToDelete)}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name || 'this project'}"? All sub-sites will be affected.`}
        confirmLabel="Delete Project"
        onConfirm={confirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
};

export default Projects;
