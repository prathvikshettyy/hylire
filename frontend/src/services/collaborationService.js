import { apiRequest } from './api';
import { localChat, localUpdates, syncCollection } from '../utils/localStore';

export const getLocalChatMessages = (projectId) =>
  projectId ? localChat.listByProject(projectId) : [];

export const syncChatMessages = async (projectId, token) => {
  if (!projectId) return [];
  try {
    const data = await apiRequest(`/chat/project/${projectId}`, { token });
    if (Array.isArray(data) && data.length > 0) {
      syncCollection('chatMessages', data);
    }
  } catch {
    // Offline fallback
  }
  return localChat.listByProject(projectId);
};

export const sendChatMessage = async (payload, token) => {
  const savedMsg = localChat.create(payload);
  try {
    await apiRequest('/chat/send', {
      method: 'POST',
      token,
      body: { ...payload, id: savedMsg?.id }
    });
  } catch {
    // Offline fallback
  }
  return localChat.listByProject(payload.projectId);
};

export const getLocalUpdates = () => localUpdates.list();

export const syncProjectUpdates = async (token) => {
  try {
    const data = await apiRequest('/updates', { token });
    if (Array.isArray(data) && data.length > 0) {
      return syncCollection('projectUpdates', data);
    }
  } catch {
    // Offline fallback
  }
  return localUpdates.list();
};

export const createProjectUpdate = async (payload, token) => {
  const newUpd = localUpdates.create(payload);
  try {
    await apiRequest('/updates', {
      method: 'POST',
      token,
      body: { ...payload, id: newUpd.id }
    });
  } catch {
    // Offline fallback
  }
  return localUpdates.list();
};

export const deleteProjectUpdate = async (updateId, token) => {
  localUpdates.delete(updateId);
  try {
    await apiRequest(`/updates/${updateId}`, {
      method: 'DELETE',
      token
    });
  } catch {
    // Offline fallback
  }
  return localUpdates.list();
};
