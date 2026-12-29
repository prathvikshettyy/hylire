import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Building } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { TASK_MANAGE_ROLES } from '../../utils/constants';
import CreateTask from './CreateTask';
import TaskBoard from './TaskBoard';

const Tasks = () => {
  const { user } = useAuth();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    tasks,
    team,
    addTask,
    advanceTaskStatus
  } = useTasks();

  const [showAddForm, setShowAddForm] = useState(false);

  const canManage = Boolean(user && TASK_MANAGE_ROLES.includes(user.role));

  const handleCreateTask = async (payload) => {
    await addTask(payload);
    setShowAddForm(false);
  };

  return (
    <div className="main-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem' }}>
            Task Board
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Organize daily operations and manage workforce checklists</p>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 200 }}
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
          >
            {sites.length === 0 ? (
              <option value="">No Sites Available</option>
            ) : (
              sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            )}
          </select>

          {canManage && (
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn btn-primary"
              style={{ display: 'flex', gap: 6, alignItems: 'center' }}
            >
              <Plus size={16} />
              <span>{showAddForm ? 'Board View' : 'Add Task'}</span>
            </button>
          )}
        </div>
      </div>

      {sites.length === 0 && !showAddForm ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: 520, margin: '40px auto', borderRadius: 16 }}>
          <Building size={48} style={{ color: 'var(--primary-color)', margin: '0 auto 16px', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: 8, color: 'var(--text-primary)' }}>
            No Construction Sites Available
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20, lineHeight: 1.5 }}>
            Tasks are allocated to specific project sites. Create a project and site to start deploying workforce
            checklists.
          </p>
          <Link
            to="/projects"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
          >
            Go to Projects
          </Link>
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
        <TaskBoard tasks={tasks} team={team} onAdvanceStatus={advanceTaskStatus} />
      )}
    </div>
  );
};

export default Tasks;
