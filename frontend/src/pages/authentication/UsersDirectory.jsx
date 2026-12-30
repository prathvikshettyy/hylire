import React, { useState } from 'react';
import { Users, Search, X } from 'lucide-react';
import { getInitials } from '../../utils/formatters';

const getRolePillClass = (role) => {
  switch (role) {
    case 'builder':
    case 'admin':
      return 'is-copper';
    case 'engineer':
      return 'is-success';
    case 'contractor':
      return 'is-warning';
    case 'client':
    case 'worker':
    default:
      return 'is-info';
  }
};

const UsersDirectory = ({ users = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !q ||
      (u.fullName && u.fullName.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <section className="usr-panel" aria-label="Active system users directory">
      <div className="est-panel-head">
        <h2 className="est-panel-title">
          <Users size={17} strokeWidth={1.85} aria-hidden="true" />
          <span>Users Directory</span>
        </h2>
        <span className="dash-pill is-info">
          {filteredUsers.length} of {users.length}
        </span>
      </div>

      {/* Search and Role Filter */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="ops-search-wrap" style={{ maxWidth: 'none' }}>
          <Search size={14} className="ops-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="ops-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users"
          />
          {searchQuery && (
            <button
              type="button"
              className="ops-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <select
          className="ops-select-compact"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter users by role"
        >
          <option value="all">All Roles</option>
          <option value="builder">Builder</option>
          <option value="engineer">Engineer</option>
          <option value="contractor">Contractor</option>
          <option value="worker">Worker</option>
          <option value="client">Client</option>
        </select>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="dash-empty">
          <Users size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">No matching accounts</p>
          <p className="dash-empty-desc">Try clearing the search query or role filter.</p>
        </div>
      ) : (
        <div className="usr-list">
          {filteredUsers.map((u) => (
            <article key={u.id || u.email} className="usr-row">
              <div className="usr-row-main">
                <span className="usr-avatar" aria-hidden="true">
                  {getInitials(u.fullName || u.email)}
                </span>
                <div className="usr-meta">
                  <span className="usr-name">{u.fullName || 'User'}</span>
                  <span className="usr-email">{u.email}</span>
                </div>
              </div>
              <span className={`dash-pill ${getRolePillClass(u.role)}`}>
                {u.role}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default UsersDirectory;
