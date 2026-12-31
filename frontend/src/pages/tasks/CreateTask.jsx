import React, { useState, useEffect } from 'react';
import { CheckSquare, AlertCircle, X } from 'lucide-react';

const CreateTask = ({ sites = [], defaultSiteId = '', team = [], onCreate, onCancel }) => {
  const [siteId, setSiteId] = useState(defaultSiteId || (sites[0]?.id ?? ''));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (defaultSiteId) {
      setSiteId(defaultSiteId);
    } else if (!siteId && sites.length > 0) {
      setSiteId(sites[0].id);
    }
  }, [defaultSiteId, sites, siteId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const effectiveSiteId = siteId || defaultSiteId || (sites.length > 0 ? sites[0].id : '');

    const nextErrors = {};
    if (!effectiveSiteId) {
      nextErrors.siteId = 'Please select or create a construction site first.';
    }
    if (!name.trim()) {
      nextErrors.name = 'Please enter a task headline.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onCreate({
        siteId: effectiveSiteId,
        name: name.trim(),
        description: description.trim(),
        assignedTo: assignedTo || null,
        priority: priority || 'medium',
        deadline: deadline || null,
        stage: 'todo',
        status: 'todo'
      });

      setName('');
      setDescription('');
      setAssignedTo('');
      setPriority('medium');
      setDeadline('');
    } catch (err) {
      setSubmitError(err?.message || 'Could not create task. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ops-form-card" aria-label="Allocate new site task">
      <div className="ops-form-head">
        <div>
          <h2 className="ops-form-title">
            <CheckSquare size={19} strokeWidth={1.85} aria-hidden="true" />
            <span>Allocate New Site Task</span>
          </h2>
          <p className="ops-form-subtitle">
            Assign a construction checklist item with priority, owner, and target due date.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="ops-modal-close"
          aria-label="Close create task form"
        >
          <X size={16} />
        </button>
      </div>

      {submitError && (
        <div className="ops-banner is-error" role="alert" style={{ marginBottom: 16 }}>
          <span className="ops-banner-main">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{submitError}</span>
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="ops-form-body" noValidate>
        <div className="ops-form-section">
          <h3 className="ops-form-section-title">Task Details</h3>

          <div className="ops-field">
            <label htmlFor="task-site" className="ops-label">
              Target Construction Site<span className="ops-req">*</span>
            </label>
            <select
              id="task-site"
              className={`form-select ${errors.siteId ? 'ops-input-error' : ''}`}
              value={siteId || defaultSiteId || (sites.length > 0 ? sites[0].id : '')}
              onChange={(e) => {
                setSiteId(e.target.value);
                if (errors.siteId) setErrors((prev) => ({ ...prev, siteId: undefined }));
              }}
              required
            >
              {sites.length === 0 ? (
                <option value="">No Sites Found — Create a Site first</option>
              ) : (
                sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
            {errors.siteId && <span className="ops-field-error">{errors.siteId}</span>}
          </div>

          <div className="ops-field">
            <label htmlFor="task-name" className="ops-label">
              Task Headline<span className="ops-req">*</span>
            </label>
            <input
              id="task-name"
              type="text"
              className={`form-input ${errors.name ? 'ops-input-error' : ''}`}
              placeholder="e.g. Foundation Pour - Stage 2"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              required
            />
            {errors.name && <span className="ops-field-error">{errors.name}</span>}
          </div>

          <div className="ops-field">
            <label htmlFor="task-desc" className="ops-label">
              Task Description
            </label>
            <textarea
              id="task-desc"
              className="form-textarea"
              rows={3}
              placeholder="List work requirements, inspection criteria, or materials needed..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div className="ops-form-section">
          <h3 className="ops-form-section-title">Assignment &amp; Schedule</h3>

          <div className="form-grid-2">
            <div className="ops-field">
              <label htmlFor="task-assignee" className="ops-label">
                Assign To
              </label>
              <select
                id="task-assignee"
                className="form-select"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Unassigned</option>
                {team.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="ops-field">
              <label htmlFor="task-priority" className="ops-label">
                Priority Level
              </label>
              <select
                id="task-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
          </div>

          <div className="ops-field">
            <label htmlFor="task-deadline" className="ops-label">
              Due Date
            </label>
            <input
              id="task-deadline"
              type="date"
              className="form-input"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
        </div>

        <div className="ops-form-actions">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="dash-btn-outline"
            style={{ minHeight: 40, padding: '0 18px', fontSize: 'var(--text-sm)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="dash-btn-copper"
            style={{ minHeight: 40, padding: '0 20px' }}
          >
            {submitting ? (
              <>
                <span className="hl-btn-spinner" aria-hidden="true" />
                <span>Deploying Task…</span>
              </>
            ) : (
              'Deploy Task'
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreateTask;
