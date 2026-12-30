import React, { useState } from 'react';
import { Calendar, ArrowRight, User, MapPin, AlertTriangle, X, CheckSquare } from 'lucide-react';
import { TASK_COLUMNS, TASK_STATUS_FLOW } from '../../utils/constants';
import Modal from '../../components/common/Modal';

const normalizeStage = (task) => {
  const raw = String(task.status || task.stage || 'todo').toLowerCase();
  if (raw === 'in_progress') return 'in-progress';
  if (raw === 'in_review') return 'in-review';
  if (raw === 'completed') return 'done';
  return raw;
};

const getNextStageLabel = (currentKey) => {
  const next = TASK_STATUS_FLOW[currentKey];
  if (!next) return '';
  const match = TASK_COLUMNS.find((c) => c.key === next);
  return match ? match.label : 'Next';
};

const isTaskOverdue = (task) => {
  if (!task.deadline) return false;
  if (normalizeStage(task) === 'done') return false;
  const due = new Date(`${task.deadline}T23:59:59`);
  return !Number.isNaN(due.getTime()) && due.getTime() < Date.now();
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return 'No due date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getPriorityMeta = (priority) => {
  const p = String(priority || 'medium').toLowerCase();
  if (p === 'high') return { label: 'High', cls: 'is-danger', cardCls: 'is-high' };
  if (p === 'low') return { label: 'Low', cls: 'is-info', cardCls: 'is-low' };
  return { label: 'Medium', cls: 'is-warning', cardCls: 'is-medium' };
};

const getStatusLabel = (stageKey) => {
  const match = TASK_COLUMNS.find((c) => c.key === stageKey);
  return match ? match.label : stageKey;
};

const getStatusPillCls = (stageKey) => {
  if (stageKey === 'done') return 'is-success';
  if (stageKey === 'in-progress') return 'is-copper';
  if (stageKey === 'in-review') return 'is-info';
  return 'is-warning';
};

const TaskBoard = ({
  tasks = [],
  team = [],
  siteName = '',
  projectName = '',
  viewMode = 'board',
  onAdvanceStatus
}) => {
  const [selectedTask, setSelectedTask] = useState(null);

  const getTeamName = (uId) => {
    const member = team.find((t) => t.id === uId);
    return member ? `${member.fullName} (${member.role})` : 'Unassigned';
  };

  const handleAdvanceClick = (e, task) => {
    e.stopPropagation();
    const rawStatus = task.status || task.stage || 'todo';
    onAdvanceStatus(task.id, rawStatus);
    if (selectedTask?.id === task.id) {
      const nextKey = TASK_STATUS_FLOW[rawStatus] || TASK_STATUS_FLOW[normalizeStage(task)];
      if (nextKey) {
        setSelectedTask({ ...selectedTask, status: nextKey, stage: nextKey });
      }
    }
  };

  const locationLabel = projectName && siteName
    ? `${projectName} · ${siteName}`
    : siteName || projectName || '';

  return (
    <>
      {viewMode === 'list' ? (
        tasks.length === 0 ? (
          <div className="ops-empty">
            <CheckSquare size={32} strokeWidth={1.5} aria-hidden="true" />
            <h3 className="ops-empty-title">No tasks found</h3>
            <p className="ops-empty-desc">
              Try clearing active filters or add a new task for this site.
            </p>
          </div>
        ) : (
          <div className="tsk-list" role="list" aria-label="Task list">
            {tasks.map((task) => {
              const stageKey = normalizeStage(task);
              const isDone = stageKey === 'done';
              const overdue = isTaskOverdue(task);
              const pri = getPriorityMeta(task.priority);
              const nextLabel = getNextStageLabel(stageKey);

              return (
                <div
                  key={task.id}
                  role="listitem"
                  tabIndex={0}
                  className={`tsk-list-row ${isDone ? 'is-done' : overdue ? 'is-overdue' : pri.cardCls}`}
                  onClick={() => setSelectedTask(task)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTask(task);
                    }
                  }}
                >
                  <div className="tsk-list-main">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="tsk-list-title">{task.name}</span>
                      <span className={`dash-pill ${pri.cls}`}>{pri.label}</span>
                      {overdue && (
                        <span className="dash-pill is-danger">
                          <AlertTriangle size={10} aria-hidden="true" /> Overdue
                        </span>
                      )}
                    </div>
                    {task.description && <span className="tsk-list-sub">{task.description}</span>}
                  </div>

                  <div className="tsk-card-assignee tsk-list-hide-md">
                    <User size={13} aria-hidden="true" />
                    <span>{getTeamName(task.assignedTo)}</span>
                  </div>

                  <div className="tsk-list-hide-md">
                    <span className={`dash-pill ${getStatusPillCls(stageKey)}`}>
                      {getStatusLabel(stageKey)}
                    </span>
                  </div>

                  <div className={`tsk-due ${overdue ? 'is-overdue' : ''}`}>
                    <Calendar size={12} aria-hidden="true" />
                    <span>{formatShortDate(task.deadline)}</span>
                  </div>

                  <div>
                    {!isDone && nextLabel && (
                      <button
                        type="button"
                        className="tsk-advance-btn"
                        onClick={(e) => handleAdvanceClick(e, task)}
                        title={`Move to ${nextLabel}`}
                      >
                        <span>{nextLabel}</span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="tsk-board" aria-label="Kanban task board">
          {TASK_COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => normalizeStage(t) === col.key);
            return (
              <section key={col.key} className="tsk-column" aria-label={`${col.label} column`}>
                <header className="tsk-col-header">
                  <span className="tsk-col-title">
                    <span className={`tsk-col-dot is-${col.key}`} aria-hidden="true" />
                    <span>{col.label}</span>
                  </span>
                  <span className="tsk-col-count">{colTasks.length}</span>
                </header>

                <div className="tsk-col-body">
                  {colTasks.length === 0 ? (
                    <div className="tsk-col-empty">No tasks in {col.label}</div>
                  ) : (
                    colTasks.map((task) => {
                      const stageKey = normalizeStage(task);
                      const isDone = stageKey === 'done';
                      const overdue = isTaskOverdue(task);
                      const pri = getPriorityMeta(task.priority);
                      const nextLabel = getNextStageLabel(stageKey);

                      return (
                        <article
                          key={task.id}
                          tabIndex={0}
                          className={`tsk-card ${isDone ? 'is-done' : overdue ? 'is-overdue' : pri.cardCls}`}
                          onClick={() => setSelectedTask(task)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedTask(task);
                            }
                          }}
                        >
                          <div className="tsk-card-badges">
                            <span className={`dash-pill ${pri.cls}`}>{pri.label}</span>
                            {overdue && (
                              <span className="dash-pill is-danger">
                                <AlertTriangle size={10} aria-hidden="true" /> Overdue
                              </span>
                            )}
                            {isDone && (
                              <span className="dash-pill is-success">Done</span>
                            )}
                          </div>

                          <h4 className="tsk-card-title">{task.name}</h4>
                          {task.description && <p className="tsk-card-desc">{task.description}</p>}

                          {locationLabel && (
                            <div className="tsk-card-site" title={locationLabel}>
                              <MapPin size={11} aria-hidden="true" />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {locationLabel}
                              </span>
                            </div>
                          )}

                          <div className="tsk-card-meta">
                            <div className="tsk-card-assignee">
                              <User size={12} aria-hidden="true" />
                              <span>{getTeamName(task.assignedTo)}</span>
                            </div>

                            <div className="tsk-card-foot">
                              <span className={`tsk-due ${overdue ? 'is-overdue' : ''}`}>
                                <Calendar size={11} aria-hidden="true" />
                                <span>{formatShortDate(task.deadline)}</span>
                              </span>

                              {!isDone && nextLabel && (
                                <button
                                  type="button"
                                  className="tsk-advance-btn"
                                  onClick={(e) => handleAdvanceClick(e, task)}
                                  title={`Move to ${nextLabel}`}
                                  aria-label={`Move ${task.name} to ${nextLabel}`}
                                >
                                  <span>{nextLabel}</span>
                                  <ArrowRight size={11} aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Task Details Modal */}
      {selectedTask && (() => {
        const stageKey = normalizeStage(selectedTask);
        const isDone = stageKey === 'done';
        const overdue = isTaskOverdue(selectedTask);
        const pri = getPriorityMeta(selectedTask.priority);
        const nextLabel = getNextStageLabel(stageKey);

        return (
          <Modal isOpen={Boolean(selectedTask)} onClose={() => setSelectedTask(null)} maxWidth={560}>
            <div className="modal-body-pad" style={{ padding: 24 }}>
              <div className="ops-form-head">
                <div style={{ minWidth: 0 }}>
                  <div className="tsk-card-badges" style={{ marginBottom: 8 }}>
                    <span className={`dash-pill ${getStatusPillCls(stageKey)}`}>
                      {getStatusLabel(stageKey)}
                    </span>
                    <span className={`dash-pill ${pri.cls}`}>{pri.label} Priority</span>
                    {overdue && (
                      <span className="dash-pill is-danger">
                        <AlertTriangle size={10} aria-hidden="true" /> Overdue
                      </span>
                    )}
                  </div>
                  <h2 className="ops-form-title" style={{ fontSize: 'var(--text-xl)' }}>
                    {selectedTask.name}
                  </h2>
                </div>
                <button
                  type="button"
                  className="ops-modal-close"
                  onClick={() => setSelectedTask(null)}
                  aria-label="Close task details"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="ops-form-body">
                <div>
                  <div className="tsk-detail-k" style={{ marginBottom: 6 }}>Description</div>
                  <p className="tsk-detail-desc">
                    {selectedTask.description || 'No description provided for this task.'}
                  </p>
                </div>

                <div className="tsk-detail-grid">
                  <div className="tsk-detail-item">
                    <span className="tsk-detail-k">Assigned To</span>
                    <span className="tsk-detail-v">{getTeamName(selectedTask.assignedTo)}</span>
                  </div>
                  <div className="tsk-detail-item">
                    <span className="tsk-detail-k">Due Date</span>
                    <span className="tsk-detail-v" style={overdue ? { color: 'var(--color-error)' } : undefined}>
                      {formatShortDate(selectedTask.deadline)}
                    </span>
                  </div>
                  {projectName && (
                    <div className="tsk-detail-item">
                      <span className="tsk-detail-k">Project</span>
                      <span className="tsk-detail-v">{projectName}</span>
                    </div>
                  )}
                  {siteName && (
                    <div className="tsk-detail-item">
                      <span className="tsk-detail-k">Construction Site</span>
                      <span className="tsk-detail-v">{siteName}</span>
                    </div>
                  )}
                </div>

                <div className="ops-form-actions">
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
                    className="dash-btn-outline"
                    style={{ minHeight: 38, padding: '0 16px', fontSize: 'var(--text-sm)' }}
                  >
                    Close
                  </button>
                  {!isDone && nextLabel && (
                    <button
                      type="button"
                      onClick={(e) => handleAdvanceClick(e, selectedTask)}
                      className="dash-btn-copper"
                      style={{ minHeight: 38, padding: '0 18px' }}
                    >
                      <span>Move to {nextLabel}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}
    </>
  );
};

export default TaskBoard;
