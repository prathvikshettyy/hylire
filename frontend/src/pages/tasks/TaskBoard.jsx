import React from 'react';
import { Calendar, ArrowRight, User } from 'lucide-react';
import { TASK_COLUMNS } from '../../utils/constants';

const TaskBoard = ({ tasks = [], team = [], onAdvanceStatus }) => {
  const getTeamName = (uId) => {
    const member = team.find((t) => t.id === uId);
    return member ? `${member.fullName} (${member.role})` : 'Unassigned';
  };

  return (
    <div className="kanban-board">
      {TASK_COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key || t.stage === col.key);
        return (
          <div key={col.key} className="kanban-column">
            <div className="kanban-column-header">
              <span>{col.label}</span>
              <span className={`badge ${col.badgeClass}`} style={{ fontSize: '0.65rem' }}>
                {colTasks.length}
              </span>
            </div>

            {colTasks.length === 0 ? (
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-dim)',
                  textAlign: 'center',
                  padding: '24px 0',
                  border: '1px dashed rgba(255,255,255,0.03)',
                  borderRadius: 12
                }}
              >
                No Tasks
              </div>
            ) : (
              colTasks.map((task) => {
                const currentStatus = task.status || task.stage;
                const priorityClass =
                  task.priority === 'high'
                    ? 'badge-error'
                    : task.priority === 'medium'
                      ? 'badge-warning'
                      : 'badge-info';

                return (
                  <div key={task.id} className="kanban-card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span className={`badge ${priorityClass}`} style={{ fontSize: '0.6rem' }}>
                          {task.priority}
                        </span>
                      </div>
                      <h4 className="kanban-card-title">{task.name}</h4>
                      <p className="kanban-card-desc">{task.description}</p>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 10 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          marginBottom: 8
                        }}
                      >
                        <User size={12} style={{ color: 'var(--primary-color)' }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {getTeamName(task.assignedTo)}
                        </span>
                      </div>

                      <div className="kanban-card-footer">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                          <Calendar size={10} />
                          <span>{task.deadline || 'No Date'}</span>
                        </div>

                        {currentStatus !== 'done' && (
                          <button
                            type="button"
                            onClick={() => onAdvanceStatus(task.id, currentStatus)}
                            className="btn btn-secondary"
                            style={{ padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}
                            title="Advance Status"
                          >
                            <ArrowRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TaskBoard;
