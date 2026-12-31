import React, { useState } from 'react';
import { Briefcase, AlertCircle, X } from 'lucide-react';

const CreateProject = ({ clients = [], onCreate, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [clientId, setClientId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), description, budget, startDate, endDate, clientId });
      setName('');
      setDescription('');
      setBudget('');
      setStartDate('');
      setEndDate('');
      setClientId('');
    } catch (err) {
      setSubmitError(err?.message || 'Could not create project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ops-form-card" aria-label="Create new project">
      <div className="ops-form-head">
        <div>
          <h2 className="ops-form-title">
            <Briefcase size={19} strokeWidth={1.85} aria-hidden="true" />
            <span>Initialize New Project</span>
          </h2>
          <p className="ops-form-subtitle">
            Define scope, authorized budget, client association, and schedule.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="ops-modal-close"
          aria-label="Close create project form"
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
            <label htmlFor="proj-name" className="ops-label">
              Project Name<span className="ops-req">*</span>
            </label>
            <input
              id="proj-name"
              type="text"
              className={`form-input ${errors.name ? 'ops-input-error' : ''}`}
              placeholder="e.g. Apex Commercial Tower"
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
            <label htmlFor="proj-desc" className="ops-label">
              Description
            </label>
            <textarea
              id="proj-desc"
              className="form-textarea"
              rows={3}
              placeholder="Details about building type, scope, or zoning regulations..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div className="ops-form-section">
          <h3 className="ops-form-section-title">Budget &amp; Client</h3>

          <div className="form-grid-2">
            <div className="ops-field">
              <label htmlFor="proj-budget" className="ops-label">
                Total Allocated Budget (₹)
              </label>
              <input
                id="proj-budget"
                type="number"
                className={`form-input ${errors.budget ? 'ops-input-error' : ''}`}
                placeholder="e.g. 15000000"
                min="0"
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  if (errors.budget) setErrors((prev) => ({ ...prev, budget: undefined }));
                }}
              />
              {errors.budget && <span className="ops-field-error">{errors.budget}</span>}
            </div>

            <div className="ops-field">
              <label htmlFor="proj-client" className="ops-label">
                Associated Client
              </label>
              <select
                id="proj-client"
                className="form-select"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              >
                <option value="">Select client</option>
                {clients.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="ops-form-section">
          <h3 className="ops-form-section-title">Schedule</h3>

          <div className="form-grid-2">
            <div className="ops-field">
              <label htmlFor="proj-start" className="ops-label">
                Start Date
              </label>
              <input
                id="proj-start"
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
              <label htmlFor="proj-end" className="ops-label">
                Target End Date
              </label>
              <input
                id="proj-end"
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
                <span>Creating Project…</span>
              </>
            ) : (
              'Create Project'
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreateProject;
