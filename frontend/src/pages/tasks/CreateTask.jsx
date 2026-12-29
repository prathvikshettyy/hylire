import React, { useState, useEffect } from 'react';
import { CheckSquare } from 'lucide-react';

const CreateTask = ({ sites = [], defaultSiteId = '', team = [], onCreate, onCancel }) => {
  const [siteId, setSiteId] = useState(defaultSiteId || (sites[0]?.id ?? ''));
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    if (defaultSiteId) {
      setSiteId(defaultSiteId);
    } else if (!siteId && sites.length > 0) {
      setSiteId(sites[0].id);
    }
  }, [defaultSiteId, sites, siteId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const effectiveSiteId = siteId || defaultSiteId || (sites.length > 0 ? sites[0].id : '');

    if (!name.trim()) {
      alert('Please enter a task headline.');
      return;
    }
    if (!effectiveSiteId) {
      alert('Please select or create a construction site first.');
      return;
    }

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
  };

  return (
    <div className="card" style={{ maxWidth: 600, margin: '0 auto', width: '100%' }}>
      <h2 className="card-title">
        <CheckSquare size={18} /> Allocate New Site Task
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Select Target Site</label>
          <select
            className="form-select"
            value={siteId || defaultSiteId || (sites.length > 0 ? sites[0].id : '')}
            onChange={(e) => setSiteId(e.target.value)}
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
        </div>

        <div className="form-group">
          <label className="form-label">Task Headline</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Foundation Pour - Stage 2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Task Description</label>
          <textarea
            className="form-textarea"
            rows="3"
            placeholder="List work requirements, materials needed..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Assign To</label>
            <select className="form-select" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
              <option value="">Select Assignee</option>
              {team.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName} ({t.role})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority Level</label>
            <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Task Deadline</label>
          <input
            type="date"
            className="form-input"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            Deploy Task
          </button>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
