import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCollaboration } from '../../hooks/useCollaboration';
import Chat from './Chat';
import TeamMembers from './TeamMembers';

const TeamCollaboration = () => {
  const { user } = useAuth();
  const { projects, selectedProjectId, setSelectedProjectId, messages, postMessage } = useCollaboration();

  const getProjectName = () => {
    const proj = projects.find((p) => p.id === selectedProjectId);
    return proj ? proj.name : projects[0]?.name || 'General Channel';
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
    <div className="main-view ops-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Project Communication</span>
          <h1 className="dash-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageSquare size={26} strokeWidth={1.85} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
            <span>Team Collaboration</span>
          </h1>
          <p className="dash-subtitle">
            Project-scoped channels for coordination between builders, engineers, contractors, and site teams.
          </p>
        </div>

        <div className="ops-header-actions">
          <select
            className="ops-select-compact"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            aria-label="Select project channel"
            style={{ minWidth: 190, height: 39 }}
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
      </header>

      <div className="col-layout">
        <Chat
          projectName={getProjectName()}
          user={user}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
        <TeamMembers
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
        />
      </div>
    </div>
  );
};

export default TeamCollaboration;
