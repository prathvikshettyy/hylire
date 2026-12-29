import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useCollaboration } from '../../hooks/useCollaboration';
import Chat from './Chat';
import TeamMembers from './TeamMembers';

const TeamCollaboration = () => {
  const { user } = useAuth();
  const { projects, selectedProjectId, setSelectedProjectId, messages, postMessage } = useCollaboration();

  const getProjectName = () => {
    const proj = projects.find((p) => p.id === selectedProjectId);
    return proj ? proj.name : projects[0]?.name || 'Collaboration Channel';
  };

  const handleSendMessage = async (textToSend) => {
    const activeProjId = selectedProjectId || (projects.length > 0 ? projects[0].id : null);
    if (!activeProjId) return;

    await postMessage({
      projectId: activeProjId,
      senderId: user ? user.id : 'u-1',
      senderName: user ? user.fullName || user.email : 'John Builder',
      role: user ? user.role : 'builder',
      messageText: textToSend,
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="main-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem' }}>
            Collaboration Desk
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Project-wide team instant messenger and sharing platform</p>
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 240 }}
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
        >
          {projects.length > 0 ? (
            projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))
          ) : (
            <option value="">General Project Channel</option>
          )}
        </select>
      </div>

      <div className="split-grid-chat">
        <Chat
          projectName={getProjectName()}
          user={user}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
        <TeamMembers />
      </div>
    </div>
  );
};

export default TeamCollaboration;
