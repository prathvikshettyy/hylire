import { apiRequest } from './api';
import {
  localChat,
  localUpdates,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalChatMessages = (projectId) =>
  projectId ? localChat.listByProject(projectId) : [];

export const syncChatMessages = async (projectId, token) => {
  if (!projectId) return [];
  try {
    const data = await apiRequest(`/chat/project/${projectId}`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('chatMessages', 'projectId', projectId, data);
    }
  } catch {
    // Offline fallback
  }
  return localChat.listByProject(projectId);
};

export const sendChatMessage = async (payload, token) => {
  try {
    const created = await apiRequest('/chat/send', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('chatMessages', created);
      return await syncChatMessages(payload.projectId, token);
    }
  } catch {
    // Offline fallback
    localChat.create(payload);
  }
  return localChat.listByProject(payload.projectId);
};

export const getLocalUpdates = () => localUpdates.list();

export const syncProjectUpdates = async (token) => {
  try {
    const data = await apiRequest('/updates', { token });
    if (Array.isArray(data)) {
      return replaceCollection('projectUpdates', data);
    }
  } catch {
    // Offline fallback
  }
  return localUpdates.list();
};

export const createProjectUpdate = async (payload, token) => {
  try {
    const created = await apiRequest('/updates', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('projectUpdates', created);
      return await syncProjectUpdates(token);
    }
  } catch {
    // Offline fallback
    localUpdates.create(payload);
  }
  return localUpdates.list();
};

export const deleteProjectUpdate = async (updateId, token) => {
  try {
    await apiRequest(`/updates/${updateId}`, {
      method: 'DELETE',
      token
    });
    localUpdates.delete(updateId);
    return await syncProjectUpdates(token);
  } catch {
    // Offline fallback
    localUpdates.delete(updateId);
  }
  return localUpdates.list();
};
