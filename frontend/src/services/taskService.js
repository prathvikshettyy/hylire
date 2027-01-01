import { apiRequest } from './api';
import {
  localTasks,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalTasks = (siteId) => localTasks.list(siteId);

export const syncTasksBySite = async (siteId, token) => {
  if (!siteId) return [];
  try {
    const data = await apiRequest(`/tasks?siteId=${encodeURIComponent(siteId)}`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('tasks', 'siteId', siteId, data);
    }
  } catch {
    // Offline fallback
  }
  return localTasks.list(siteId);
};

export const createTask = async (payload, token) => {
  try {
    const created = await apiRequest('/tasks', {
      method: 'POST',
      token,
      body: payload
    });
    if (created && created.id) {
      upsertCollectionItem('tasks', created);
      return await syncTasksBySite(payload.siteId, token);
    }
  } catch (err) {
    console.warn('Task background sync note:', err);
    localTasks.create(payload);
  }
  return localTasks.list(payload.siteId);
};

export const updateTaskStage = async (taskId, nextStatus, token) => {
  try {
    const updated = await apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      token,
      body: { status: nextStatus, stage: nextStatus }
    });
    if (updated && updated.id) {
      upsertCollectionItem('tasks', updated);
      return nextStatus;
    }
  } catch {
    // Offline fallback
  }
  localTasks.updateStage(taskId, nextStatus);
  return nextStatus;
};
