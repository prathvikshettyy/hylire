import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  X,
  HardHat,
  LayoutGrid,
  List,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { TASK_MANAGE_ROLES } from '../../utils/constants';
import { getLocalStore } from '../../utils/localStore';
import CreateTask from './CreateTask';
import TaskBoard from './TaskBoard';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import SyncButton from '../../components/common/SyncButton';
import { TaskBoardSkeleton } from '../../components/common/Skeleton';

const PRIORITY_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
  { key: 'overdue', label: 'Overdue' }
];

const normalizeStage = (task) => {
  const raw = String(task.status || task.stage || 'todo').toLowerCase();
  if (raw === 'in_progress') return 'in-progress';
  if (raw === 'in_review') return 'in-review';
  if (raw === 'completed') return 'done';
  return raw;
};

const isTaskOverdue = (task) => {
  if (!task.deadline) return false;
  if (normalizeStage(task) === 'done') return false;
  const due = new Date(`${task.deadline}T23:59:59`);
  return !Number.isNaN(due.getTime()) && due.getTime() < Date.now();
};

const Tasks = () => {
  const { user } = useAuth();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    tasks,
    team,
    loading,
    addTask,
    advanceTaskStatus,
    refreshTasks
  } = useTasks();

  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [viewMode, setViewMode] = useState('board');
  const [feedback, setFeedback] = useState('');
  const [syncing, setSyncing] = useState(false);

  const canManage = Boolean(user && TASK_MANAGE_ROLES.includes(String(user.role || '').toLowerCase()));
  const isWorker = user?.role === 'worker';

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(''), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const currentSite = useMemo(
    () => sites.find((s) => s.id === selectedSiteId) || null,
    [sites, selectedSiteId]
  );

  const currentProjectName = useMemo(() => {
    if (!currentSite?.projectId) return '';
    try {
      const proj = (getLocalStore().projects || []).find((p) => p.id === currentSite.projectId);
      return proj?.name || '';
    } catch {
      return '';
    }
  }, [currentSite]);

  const getTeamLabel = (uId) => {
    const member = team.find((t) => t.id === uId);
    return member ? `${member.fullName} (${member.role})` : 'Unassigned';
  };

  const summary = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let inReview = 0;
    let done = 0;
    let overdue = 0;
    let high = 0;
    let medium = 0;
    let low = 0;

    tasks.forEach((t) => {
      const stage = normalizeStage(t);
      if (stage === 'todo') todo += 1;
      else if (stage === 'in-progress') inProgress += 1;
      else if (stage === 'in-review') inReview += 1;
      else if (stage === 'done') done += 1;

      if (isTaskOverdue(t)) overdue += 1;

      const pri = String(t.priority || 'medium').toLowerCase();
      if (pri === 'high') high += 1;
      else if (pri === 'low') low += 1;
      else medium += 1;
    });

    return {
      all: tasks.length,
      todo,
      inProgress,
      inReview,
      done,
      overdue,
      high,
      medium,
      low
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const pri = String(t.priority || 'medium').toLowerCase();
      if (priorityFilter === 'overdue' && !isTaskOverdue(t)) return false;
      if (priorityFilter !== 'all' && priorityFilter !== 'overdue' && pri !== priorityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.description || '').toLowerCase().includes(q) ||
        getTeamLabel(t.assignedTo).toLowerCase().includes(q)
      );
    });
  }, [tasks, searchQuery, priorityFilter, team]);

  const handleCreateTask = async (payload) => {
    await addTask(payload);
    setShowAddForm(false);
    setFeedback(`Task "${payload.name}" added to To Do.`);
  };

  const handleAdvanceStatus = async (taskId, currentStatus) => {
    await advanceTaskStatus(taskId, currentStatus);
    setFeedback('Task status updated.');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
  };

  return (
    <div className="main-view tsk-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">
            {currentProjectName ? currentProjectName : 'Field Execution'}
          </span>
          <h1 className="dash-title">Task Board</h1>
          <p className="dash-subtitle">
            {currentSite
              ? `Daily checklists, priorities, and workforce execution for ${currentSite.name}.`
              : 'Organize daily site operations, assignments, and workforce checklists.'}
          </p>
        </div>

        <div className="ops-header-actions">
          <SyncButton
            onSync={() => refreshTasks(selectedSiteId)}
            loading={loading}
            disabled={!selectedSiteId}
            label="Sync"
            onSyncStateChange={(st) => setSyncing(st === 'syncing')}
          />

          {canManage && sites.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="dash-btn-copper"
              style={{ minHeight: 39, padding: '0 16px' }}
            >
              {showAddForm ? (
                <span>Back to Board</span>
              ) : (
                <>
                  <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                  <span>Add Task</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {(syncing || (loading && tasks.length > 0)) && <div className="hl-linear-bar" aria-hidden="true" />}

      {/* Success Notification */}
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

      {sites.length === 0 && !showAddForm ? (
        <div className="ops-empty" style={{ maxWidth: 520, margin: '24px auto' }}>
          <HardHat size={36} strokeWidth={1.5} aria-hidden="true" />
          <h2 className="ops-empty-title">No Construction Sites Available</h2>
          <p className="ops-empty-desc">
            {isWorker
              ? 'No construction sites have been assigned yet. Contact your project supervisor for updates.'
              : 'Tasks are allocated to specific project sites. Create a project and site to deploy workforce checklists.'}
          </p>
          {!isWorker && (
            <Link to="/projects" className="dash-btn-copper">
              Go to Projects
            </Link>
          )}
        </div>
      ) : showAddForm ? (
        <CreateTask
          sites={sites}
          defaultSiteId={selectedSiteId}
          team={team}
          onCreate={handleCreateTask}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <>
          {/* Summary Strip */}
          <section className="ops-summary-grid" aria-label="Task summary">
            <div className="ops-summary-card">
              <span className="ops-summary-label">Total Tasks</span>
              <span className="ops-summary-value is-copper"><AnimatedNumber value={summary.all} /></span>
              <span className="ops-summary-sub">{summary.todo} to do</span>
            </div>
            <div className="ops-summary-card">
              <span className="ops-summary-label">In Progress &amp; Review</span>
              <span className="ops-summary-value"><AnimatedNumber value={summary.inProgress + summary.inReview} /></span>
              <span className="ops-summary-sub">
                {summary.inProgress} active · {summary.inReview} in review
              </span>
            </div>
            <div className="ops-summary-card">
              <span className="ops-summary-label">Completed</span>
              <span className="ops-summary-value"><AnimatedNumber value={summary.done} /></span>
              <span className="ops-summary-sub">
                {summary.all > 0 ? Math.round((summary.done / summary.all) * 100) : 0}% of site tasks
              </span>
            </div>
            <div className="ops-summary-card">
              <span className="ops-summary-label">Overdue</span>
              <span className={`ops-summary-value ${summary.overdue > 0 ? 'is-danger' : ''}`}>
                <AnimatedNumber value={summary.overdue} />
              </span>
              <span className="ops-summary-sub">
                {summary.high} high priority total
              </span>
            </div>
          </section>

          {/* Toolbar: Site, Search, Priority Filter, View Mode */}
          <div className="ops-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 320px', flexWrap: 'wrap', minWidth: 0 }}>
              <select
                className="ops-select-compact"
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value)}
                aria-label="Select construction site"
                style={{ minWidth: 180 }}
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <div className="ops-search-wrap" style={{ maxWidth: 320 }}>
                <Search size={15} className="ops-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="ops-search-input"
                  placeholder="Search tasks or assignees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search tasks"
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
            </div>

            <div className="ops-filters">
              <div className="ops-filter-tabs" role="tablist" aria-label="Filter tasks by priority">
                {PRIORITY_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={priorityFilter === f.key}
                    className={`ops-filter-tab ${priorityFilter === f.key ? 'is-active' : ''}`}
                    onClick={() => setPriorityFilter(f.key)}
                  >
                    <span>{f.label}</span>
                    <span className="ops-filter-count">{summary[f.key]}</span>
                  </button>
                ))}
              </div>

              <div className="tsk-view-toggle" role="group" aria-label="Task view mode">
                <button
                  type="button"
                  className={`tsk-view-btn ${viewMode === 'board' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('board')}
                  aria-pressed={viewMode === 'board'}
                >
                  <LayoutGrid size={13} aria-hidden="true" />
                  <span>Board</span>
                </button>
                <button
                  type="button"
                  className={`tsk-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                >
                  <List size={13} aria-hidden="true" />
                  <span>List</span>
                </button>
              </div>
            </div>
          </div>

          <div className="ops-results-meta">
            <span>
              Showing {filteredTasks.length} of {tasks.length}{' '}
              {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
            {(searchQuery || priorityFilter !== 'all') && (
              <button type="button" className="dash-btn-outline" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          {loading && tasks.length === 0 ? (
            <TaskBoardSkeleton />
          ) : (
            <TaskBoard
              tasks={filteredTasks}
              team={team}
              siteName={currentSite?.name || ''}
              projectName={currentProjectName}
              viewMode={viewMode}
              onAdvanceStatus={handleAdvanceStatus}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Tasks;
