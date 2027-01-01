import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useSupabaseRealtime } from './useSupabaseRealtime';
import { getLocalProjects, syncProjects } from '../services/projectService';
import {
  getLocalChatMessages,
  syncChatMessages,
  sendChatMessage
} from '../services/collaborationService';

export const useCollaboration = () => {
  const { token } = useAuth();

  const [projects, setProjects] = useState(() => getLocalProjects());
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const list = getLocalProjects();
    return list.length > 0 ? list[0].id : '';
  });
  const [messages, setMessages] = useState(() => {
    const list = getLocalProjects();
    const initId = list.length > 0 ? list[0].id : '';
    return initId ? getLocalChatMessages(initId) : [];
  });

  const fetchProjects = useCallback(async () => {
    const synced = await syncProjects(token);
    if (Array.isArray(synced)) {
      setProjects(synced);
      setSelectedProjectId((prev) =>
        prev && synced.some((p) => p.id === prev) ? prev : synced[0]?.id || ''
      );
    }
  }, [token]);

  const fetchChatHistory = useCallback(async () => {
    const activeProjId = selectedProjectId || (projects.length > 0 ? projects[0].id : null);
    if (!activeProjId) {
      setMessages([]);
      return;
    }
    setMessages(getLocalChatMessages(activeProjId));
    const synced = await syncChatMessages(activeProjId, token);
    setMessages(synced);
  }, [selectedProjectId, projects, token]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (selectedProjectId) {
      fetchChatHistory();
    } else {
      setMessages([]);
    }
  }, [selectedProjectId, fetchChatHistory]);

  useSupabaseRealtime(
    ['projects', 'chat_messages'],
    () => {
      fetchProjects();
      if (selectedProjectId) fetchChatHistory();
    },
    'collab-hook'
  );

  const postMessage = async (payload) => {
    const updated = await sendChatMessage(payload, token);
    setMessages(updated);
    return updated;
  };

  return {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    messages,
    postMessage,
    refreshChat: fetchChatHistory
  };
};
