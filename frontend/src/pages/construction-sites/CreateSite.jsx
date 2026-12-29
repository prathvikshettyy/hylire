import React, { useState } from 'react';
import { HardHat } from 'lucide-react';

const CreateSite = ({ projects = [], engineers = [], onCreate, onCancel }) => {
  const [projectId, setProjectId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [engineerId, setEngineerId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectId || !name.trim()) return;
    await onCreate({ projectId, name: name.trim(), address, engineerId });
    setProjectId('');
    setName('');
    setAddress('');
    setEngineerId('');
  };

  return (
    <div className="card" style={{ maxWidth: 600, margin: '0 auto', width: '100%' }}>
      <h2 className="card-title">
        <HardHat size={18} /> Add Construction Site
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Associated Project</label>
          <select
            className="form-select"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            required
          >
            <option value="">Select Project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Site Identifier/Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Block A Foundation"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Site Address / Coordinates</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Plot 12, Industrial zone"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Assigned Site Supervisor/Engineer</label>
          <select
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

        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            Deploy Site
          </button>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateSite;
