import React, { useState } from 'react';
import { HardHat, AlertCircle, X } from 'lucide-react';

const CreateSite = ({ projects = [], engineers = [], onCreate, onCancel }) => {
  const [projectId, setProjectId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [engineerId, setEngineerId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!projectId) next.projectId = 'Please select an associated project.';
    if (!name.trim()) next.name = 'Site name is required.';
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
      await onCreate({ projectId, name: name.trim(), address, engineerId });
      setProjectId('');
      setName('');
      setAddress('');
      setEngineerId('');
    } catch (err) {
      setSubmitError(err?.message || 'Could not add construction site. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="ops-form-card" aria-label="Add construction site">
      <div className="ops-form-head">
        <div>
          <h2 className="ops-form-title">
            <HardHat size={19} strokeWidth={1.85} aria-hidden="true" />
            <span>Add Construction Site</span>
          </h2>
          <p className="ops-form-subtitle">
            Link a physical site location to a project and assign a site supervisor.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="ops-modal-close"
          aria-label="Close add site form"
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
          <h3 className="ops-form-section-title">Site Identity</h3>

          <div className="ops-field">
            <label htmlFor="site-project" className="ops-label">
              Associated Project<span className="ops-req">*</span>
            </label>
            <select
              id="site-project"
              className={`form-select ${errors.projectId ? 'ops-input-error' : ''}`}
              value={projectId}
              onChange={(e) => {
                setProjectId(e.target.value);
                if (errors.projectId) setErrors((prev) => ({ ...prev, projectId: undefined }));
              }}
              required
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {errors.projectId && <span className="ops-field-error">{errors.projectId}</span>}
          </div>

          <div className="ops-field">
            <label htmlFor="site-name" className="ops-label">
              Site Identifier / Name<span className="ops-req">*</span>
            </label>
            <input
              id="site-name"
              type="text"
              className={`form-input ${errors.name ? 'ops-input-error' : ''}`}
              placeholder="e.g. Block A Foundation"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              required
            />
            {errors.name && <span className="ops-field-error">{errors.name}</span>}
          </div>
        </div>

        <div className="ops-form-section">
          <h3 className="ops-form-section-title">Location &amp; Supervision</h3>

          <div className="ops-field">
            <label htmlFor="site-address" className="ops-label">
              Site Address / Coordinates
            </label>
            <input
              id="site-address"
              type="text"
              className="form-input"
              placeholder="e.g. Plot 12, Industrial zone"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="ops-field">
            <label htmlFor="site-engineer" className="ops-label">
              Assigned Site Supervisor / Engineer
            </label>
            <select
              id="site-engineer"
              className="form-select"
              value={engineerId}
              onChange={(e) => setEngineerId(e.target.value)}
            >
              <option value="">Select Engineer</option>
              {engineers.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.fullName}
                </option>
              ))}
            </select>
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
                <span>Deploying Site…</span>
              </>
            ) : (
              'Deploy Site'
            )}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreateSite;
