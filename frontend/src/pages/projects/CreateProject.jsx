import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';

const CreateProject = ({ clients = [], onCreate, onCancel }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [clientId, setClientId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreate({ name: name.trim(), description, budget, startDate, endDate, clientId });
    setName('');
    setDescription('');
    setBudget('');
    setStartDate('');
    setEndDate('');
    setClientId('');
  };

  const inputStyle = {
    width: '100%',
    height: 48,
    fontSize: 16,
    padding: '0 14px',
    backgroundColor: 'var(--panel)',
    color: 'var(--ink)',
    border: '2px solid var(--line)',
    borderRadius: 6
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--panel)',
        border: '2px solid var(--line)',
        borderRadius: 6,
        maxWidth: 640,
        margin: '0 auto',
        width: '100%',
        padding: '20px 18px'
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 24,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: 'var(--ink)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          margin: '0 0 20px 0'
        }}
      >
        <Briefcase size={22} /> Initialize New Project
      </h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
            Project Name
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Apex Commercial Tower"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={inputStyle}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
            Description
          </label>
          <textarea
            rows="3"
            placeholder="Details about building type, zoning regulations..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              width: '100%',
              fontSize: 16,
              padding: '12px 14px',
              backgroundColor: 'var(--panel)',
              color: 'var(--ink)',
              border: '2px solid var(--line)',
              borderRadius: 6,
              resize: 'vertical'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
              Total Allocated Budget (₹)
            </label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 15000000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
              Associated Client
            </label>
            <select
              className="form-select"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              style={inputStyle}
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
              Start Date
            </label>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
              Target End Date
            </label>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{
              flex: 1,
              minHeight: 48,
              fontSize: 16,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            Create Project
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
            style={{ minHeight: 48, padding: '0 24px', fontSize: 16, fontWeight: 600 }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProject;
