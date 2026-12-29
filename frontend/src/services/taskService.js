import { apiRequest } from './api';
import { localTasks, syncCollection } from '../utils/localStore';

export const getLocalTasks = (siteId) => localTasks.list(siteId);

export const syncTasksBySite = async (siteId, token) => {
  if (!siteId) return [];
  const local = localTasks.list(siteId);
  try {
    const data = await apiRequest(`/tasks?siteId=${encodeURIComponent(siteId)}`, { token });
    if (Array.isArray(data)) {
      const merged = syncCollection('tasks', data);
      return merged.filter((t) => t.siteId === siteId);
    }
  } catch {
    // Offline fallback
  }
  return local;
};

export const createTask = async (payload, token) => {
  const newTask = localTasks.create(payload);
  let syncedList = localTasks.list(payload.siteId);
  try {
    await apiRequest('/tasks', {
      method: 'POST',
      token,
      body: { ...payload, id: newTask.id }
    });
    syncedList = await syncTasksBySite(payload.siteId, token);
  } catch (err) {
    console.warn('Task background sync note:', err);
  }
  return syncedList;
};

export const updateTaskStage = async (taskId, nextStatus, token) => {
  localTasks.updateStage(taskId, nextStatus);
  try {
    await apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      token,
      body: { status: nextStatus, stage: nextStatus }
    });
  } catch {
    // Offline fallback
  }
  return nextStatus;
};
