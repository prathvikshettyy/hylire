import React, { useState } from 'react';
import { Users } from 'lucide-react';
import SearchBar from '../../components/common/SearchBar';
import { getInitials } from '../../utils/formatters';

const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'builder':
    case 'admin':
    case 'client':
      return 'badge-info';
    case 'engineer':
      return 'badge-success';
    case 'contractor':
      return 'badge-warning';
    case 'worker':
    default:
      return 'badge-secondary';
  }
};

const UsersDirectory = ({ users = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.fullName && u.fullName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0, fontSize: '1.2rem' }}>
          <Users size={18} />
          Active System Users ({filteredUsers.length})
        </h2>
      </div>

      {/* Search and Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search user..."
          iconSize={14}
          containerStyle={{ flex: 1, minWidth: 160 }}
          inputStyle={{ paddingLeft: 30, fontSize: '0.8rem', height: 36 }}
        />

        <select
          className="form-select"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ width: 'auto', fontSize: '0.8rem', height: 36 }}
        >
          <option value="all">All Roles</option>
          <option value="builder">Builder</option>
          <option value="engineer">Engineer</option>
          <option value="contractor">Contractor</option>
          <option value="worker">Worker</option>
          <option value="client">Client</option>
        </select>
      </div>

      {/* Users List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
        {filteredUsers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No accounts match the current filter.
          </div>
        ) : (
          filteredUsers.map((u) => (
            <div
              key={u.id || u.email}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'var(--bg-subtle)',
                borderRadius: 10,
                border: '1px solid var(--border-color)',
                transition: 'var(--transition-smooth)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}
                >
                  {getInitials(u.fullName || u.email)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                    {u.fullName || 'User'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{u.email}</div>
                </div>
              </div>

              <div>
                <span className={`badge ${getRoleBadgeClass(u.role)}`} style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>
                  {u.role}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UsersDirectory;
