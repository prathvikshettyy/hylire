import React, { useState, useEffect } from 'react';
import { X, Edit3, AlertCircle } from 'lucide-react';
import Modal from '../../components/common/Modal';

const EditProjectModal = ({ project, onSave, onClose }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('planning');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (project) {
      setName(project.name || '');
      setDescription(project.description || '');
      setBudget(project.budget ?? '');
      setStartDate(project.startDate || '');
      setEndDate(project.endDate || '');
      setStatus(project.status || 'planning');
      setErrors({});
      setSubmitError('');
    }
  }, [project]);

  if (!project) return null;

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = 'Project name is required.';
    if (budget !== '' && Number(budget) < 0) next.budget = 'Budget cannot be negative.';
    if (startDate && endDate && endDate < startDate) {
      next.endDate = 'Target end date cannot be earlier than start date.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onSave(project.id, {
        name: name.trim(),
        description,
        budget: parseFloat(budget) || 0,
        startDate,
        endDate,
        status
      });
    } catch (err) {
      setSubmitError(err?.message || 'Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(project)} onClose={onClose} maxWidth={620}>
      <div className="modal-body-pad" style={{ padding: 24 }}>
        <div className="ops-form-head">
          <div>
            <h2 className="ops-form-title">
              <Edit3 size={18} strokeWidth={1.85} aria-hidden="true" />
              <span>Edit Project</span>
            </h2>
            <p className="ops-form-subtitle">
              Update details, budget, status, or schedule for {project.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="ops-modal-close"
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
            <h3 className="ops-form-section-title">Project Details</h3>

            <div className="ops-field">
              <label htmlFor="edit-proj-name" className="ops-label">
                Project Name<span className="ops-req">*</span>
              </label>
              <input
                id="edit-proj-name"
                type="text"
                className={`form-input ${errors.name ? 'ops-input-error' : ''}`}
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
              <label htmlFor="edit-proj-desc" className="ops-label">
                Description
              </label>
              <textarea
                id="edit-proj-desc"
                className="form-textarea"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          <div className="ops-form-section">
            <h3 className="ops-form-section-title">Budget &amp; Status</h3>

            <div className="form-grid-2">
              <div className="ops-field">
                <label htmlFor="edit-proj-budget" className="ops-label">
                  Allocated Budget (₹)
                </label>
                <input
                  id="edit-proj-budget"
                  type="number"
                  min="0"
                  className={`form-input ${errors.budget ? 'ops-input-error' : ''}`}
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    if (errors.budget) setErrors((prev) => ({ ...prev, budget: undefined }));
                  }}
                />
                {errors.budget && <span className="ops-field-error">{errors.budget}</span>}
              </div>

              <div className="ops-field">
                <label htmlFor="edit-proj-status" className="ops-label">
                  Project Status
                </label>
                <select
                  id="edit-proj-status"
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="ops-form-section">
            <h3 className="ops-form-section-title">Schedule</h3>

            <div className="form-grid-2">
              <div className="ops-field">
                <label htmlFor="edit-proj-start" className="ops-label">
                  Start Date
                </label>
                <input
                  id="edit-proj-start"
                  type="date"
                  className="form-input"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
                  }}
                />
              </div>

              <div className="ops-field">
                <label htmlFor="edit-proj-end" className="ops-label">
                  Target End Date
                </label>
                <input
                  id="edit-proj-end"
                  type="date"
                  className={`form-input ${errors.endDate ? 'ops-input-error' : ''}`}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    if (errors.endDate) setErrors((prev) => ({ ...prev, endDate: undefined }));
                  }}
                />
                {errors.endDate && <span className="ops-field-error">{errors.endDate}</span>}
              </div>
            </div>
          </div>

          <div className="ops-form-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="dash-btn-outline"
              style={{ minHeight: 40, padding: '0 18px', fontSize: 'var(--text-sm)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="dash-btn-copper"
              style={{ minHeight: 40, padding: '0 20px' }}
            >
              {saving ? (
                <>
                  <span className="hl-btn-spinner" aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default EditProjectModal;
