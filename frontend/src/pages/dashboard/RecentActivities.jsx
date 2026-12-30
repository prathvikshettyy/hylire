import React, { useState, useEffect, useCallback } from 'react';
import { Activity, Plus, Send, Trash2 } from 'lucide-react';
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
    <section className="dash-panel" aria-label="Recent activities">
      <div className="dash-panel-header">
        <div className="dash-panel-heading">
          <h2 className="dash-panel-title">
            <Activity size={18} strokeWidth={1.85} aria-hidden="true" />
            Recent Activities
          </h2>
          <p className="dash-panel-subtitle">
            {updates.length > 0
              ? `${updates.length} project ${updates.length === 1 ? 'update' : 'updates'} logged`
              : 'Live field notices and milestones'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddUpdate((prev) => !prev)}
          aria-expanded={showAddUpdate}
          className="dash-btn-outline"
        >
          <Plus size={14} strokeWidth={2} aria-hidden="true" />
          <span>{showAddUpdate ? 'Close' : 'Post Update'}</span>
        </button>
      </div>

      {/* Quick Update Composer */}
      {showAddUpdate && (
        <form onSubmit={handleCreateUpdate} className="dash-update-form">
          <div className="form-grid-2">
            <div>
              <label htmlFor="dash-update-project" className="dash-field-label">
                Project
              </label>
              <select
                id="dash-update-project"
                className="form-select"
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
              <label htmlFor="dash-update-category" className="dash-field-label">
                Category
              </label>
              <select
                id="dash-update-category"
                className="form-select"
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
            <label htmlFor="dash-update-message" className="dash-field-label">
              Update Note
            </label>
            <textarea
              id="dash-update-message"
              className="form-input"
              rows={2}
              placeholder="Enter live site update, inspection report, or field notice..."
              value={updateMessage}
              onChange={(e) => setUpdateMessage(e.target.value)}
              style={{ resize: 'vertical' }}
              required
            />
          </div>
          <div className="dash-update-actions">
            <button
              type="button"
              onClick={() => setShowAddUpdate(false)}
              className="dash-btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="dash-btn-copper">
              <Send size={13} strokeWidth={2} aria-hidden="true" />
              <span>Post Update</span>
            </button>
          </div>
        </form>
      )}

      {/* Activity Feed */}
      {!updates || updates.length === 0 ? (
        <div className="dash-empty">
          <Activity size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No recent activity</p>
          <p className="dash-empty-desc">
            Select Post Update above to log a site milestone, inspection note, or notice.
          </p>
        </div>
      ) : (
        <div className="dash-activity-list">
          {updates.map((upd) => {
            const borderCol =
              upd.accentColor ||
              UPDATE_CATEGORY_COLORS[upd.category] ||
              'var(--primary-color)';
            const canDelete =
              user?.role === 'builder' ||
              user?.role === 'admin' ||
              user?.fullName === upd.senderName;

            return (
              <article
                key={upd.id}
                className="dash-activity-item"
                style={{ borderLeftColor: borderCol }}
              >
                <div className="dash-activity-head">
                  <div className="dash-activity-author">
                    <strong>{upd.senderName}</strong>
                    {upd.role && <span className="dash-activity-role">{upd.role}</span>}
                    {upd.projectName && (
                      <span className="dash-activity-project">{upd.projectName}</span>
                    )}
                  </div>
                  <div className="dash-activity-right">
                    <span>{formatTimeAgo(upd.createdAt)}</span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUpdate(upd.id)}
                        className="dash-activity-del"
                        title="Delete update"
                        aria-label="Delete update"
                      >
                        <Trash2 size={13} strokeWidth={1.85} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="dash-activity-body">{upd.message || upd.messageText}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default RecentActivities;
