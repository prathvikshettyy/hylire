import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { getLocalProjects, syncProjects } from '../services/projectService';
import {
  getLocalChatMessages,
  syncChatMessages,
  sendChatMessage
} from '../services/collaborationService';
import { DEFAULT_INITIAL_STATE } from '../utils/localStore';

export const useCollaboration = () => {
  const { token } = useAuth();

  const [projects, setProjects] = useState(() => {
    const list = getLocalProjects();
    return list.length > 0 ? list : DEFAULT_INITIAL_STATE.projects;
  });

  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const list = getLocalProjects();
    if (list.length > 0) return list[0].id;
    return DEFAULT_INITIAL_STATE.projects[0]?.id || '';
  });

  const [messages, setMessages] = useState(() => {
    const list = getLocalProjects();
    const initId = list.length > 0 ? list[0].id : DEFAULT_INITIAL_STATE.projects[0]?.id || '';
    return initId ? getLocalChatMessages(initId) : [];
  });

  const fetchProjects = useCallback(async () => {
    const local = getLocalProjects();
    const currentList = local.length > 0 ? local : DEFAULT_INITIAL_STATE.projects;
    setProjects(currentList);
    if (currentList.length > 0) {
      setSelectedProjectId((prev) => prev || currentList[0].id);
    }

    const synced = await syncProjects(token);
    if (Array.isArray(synced) && synced.length > 0) {
      setProjects(synced);
      setSelectedProjectId((prev) => (prev && synced.some((p) => p.id === prev) ? prev : synced[0].id));
    }
  }, [token]);

  const fetchChatHistory = useCallback(async () => {
    const activeProjId = selectedProjectId || (projects.length > 0 ? projects[0].id : null);
    if (!activeProjId) return;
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
    }
  }, [selectedProjectId, fetchChatHistory]);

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
