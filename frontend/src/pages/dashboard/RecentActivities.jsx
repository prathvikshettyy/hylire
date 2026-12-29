import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Plus, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getLocalProjects } from '../../services/projectService';
import {
  getLocalUpdates,
  syncProjectUpdates,
  createProjectUpdate,
  deleteProjectUpdate
} from '../../services/collaborationService';
import { UPDATE_CATEGORY_COLORS } from '../../utils/constants';
import { formatTimeAgo } from '../../utils/formatters';

const RecentActivities = () => {
  const { user, token } = useAuth();
  const [updates, setUpdates] = useState(() => getLocalUpdates());
  const [projectsList, setProjectsList] = useState(() => getLocalProjects());
  const [showAddUpdate, setShowAddUpdate] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateCategory, setUpdateCategory] = useState('Site Milestone');
  const [updateProjectId, setUpdateProjectId] = useState('');

  const fetchUpdates = useCallback(async () => {
    setUpdates(getLocalUpdates());
    setProjectsList(getLocalProjects());
    const synced = await syncProjectUpdates(token);
    setUpdates(synced);
  }, [token]);

  useEffect(() => {
    fetchUpdates();
  }, [fetchUpdates]);

  const handleCreateUpdate = async (e) => {
    e.preventDefault();
    if (!updateMessage.trim()) return;

    const selectedProj = projectsList.find((p) => p.id === updateProjectId);
    const payload = {
      senderName: user?.fullName || 'John Builder',
      role: user?.role || 'builder',
      projectId: updateProjectId || null,
      projectName: selectedProj
        ? selectedProj.name
        : projectsList.length > 0
          ? projectsList[0].name
          : 'General',
      message: updateMessage.trim(),
      category: updateCategory,
      accentColor: UPDATE_CATEGORY_COLORS[updateCategory] || 'var(--accent-color)'
    };

    const updated = await createProjectUpdate(payload, token);
    setUpdates(updated);
    setUpdateMessage('');
    setShowAddUpdate(false);
  };

  const handleDeleteUpdate = async (id) => {
    const updated = await deleteProjectUpdate(id, token);
    setUpdates(updated);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertCircle size={18} color="var(--primary-color)" /> Real-Time Project Updates
        </h2>
        <button
          type="button"
          onClick={() => setShowAddUpdate(!showAddUpdate)}
          className="btn btn-secondary"
          style={{
            fontSize: '0.78rem',
            padding: '5px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            borderRadius: 8
          }}
        >
          <Plus size={14} /> {showAddUpdate ? 'Close' : 'Post Update'}
        </button>
      </div>

      {/* Quick Update Creator Form */}
      {showAddUpdate && (
        <form
          onSubmit={handleCreateUpdate}
          style={{
            marginTop: 14,
            padding: 14,
            background: 'var(--bg-subtle)',
            borderRadius: 10,
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', marginBottom: 2 }}>
                Project
              </label>
              <select
                className="form-select"
                style={{ fontSize: '0.8rem', padding: '4px 8px', height: 32, width: '100%' }}
                value={updateProjectId}
                onChange={(e) => setUpdateProjectId(e.target.value)}
              >
                <option value="">General Project</option>
                {projectsList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', marginBottom: 2 }}>
                Update Category
              </label>
              <select
                className="form-select"
                style={{ fontSize: '0.8rem', padding: '4px 8px', height: 32, width: '100%' }}
                value={updateCategory}
                onChange={(e) => setUpdateCategory(e.target.value)}
              >
                <option value="Site Milestone">Site Milestone</option>
                <option value="Safety Check">Safety Check</option>
                <option value="Material Delivery">Material Delivery</option>
                <option value="Quality Inspection">Quality Inspection</option>
                <option value="Workforce Notice">Workforce Notice</option>
              </select>
            </div>
          </div>
          <div>
            <textarea
              className="form-input"
              rows={2}
              placeholder="Enter live site update, inspection report, or field notice..."
              value={updateMessage}
              onChange={(e) => setUpdateMessage(e.target.value)}
              style={{ fontSize: '0.85rem', width: '100%', resize: 'vertical' }}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              onClick={() => setShowAddUpdate(false)}
              className="btn btn-secondary"
              style={{ fontSize: '0.78rem', padding: '5px 12px' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ fontSize: '0.78rem', padding: '5px 14px', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Send size={13} /> Broadcast Update
            </button>
          </div>
        </form>
      )}

      {/* Live Updates Stream */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', maxHeight: 380, flex: 1, marginTop: 14 }}>
        {!updates || updates.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
            No project updates posted yet. Click <strong>Post Update</strong> above to broadcast a notice.
          </div>
        ) : (
          updates.map((upd) => {
            const borderCol =
              upd.accentColor ||
              UPDATE_CATEGORY_COLORS[upd.category] ||
              'var(--primary-color)';
            return (
              <div
                key={upd.id}
                style={{
                  padding: '12px 14px',
                  background: 'var(--bg-subtle)',
                  borderLeft: `3px solid ${borderCol}`,
                  borderRadius: '0 8px 8px 0',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.75rem',
                    color: 'var(--text-dim)',
                    marginBottom: 5
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{upd.senderName}</strong>
                    {upd.role && (
                      <span className="badge" style={{ fontSize: '0.65rem', padding: '1px 6px', textTransform: 'capitalize' }}>
                        {upd.role}
                      </span>
                    )}
                    {upd.projectName && (
                      <span style={{ color: 'var(--primary-color)', fontSize: '0.72rem' }}>• {upd.projectName}</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{formatTimeAgo(upd.createdAt)}</span>
                    {(user?.role === 'builder' || user?.role === 'admin' || user?.fullName === upd.senderName) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUpdate(upd.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: 2 }}
                        title="Delete update"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.45 }}>
                  {upd.message || upd.messageText}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default RecentActivities;
