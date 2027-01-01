import { apiRequest } from './api';
import {
  localProjects,
  replaceCollection,
  replaceScopedCollection,
  upsertCollectionItem
} from '../utils/localStore';

export const getLocalProjects = () => localProjects.list();

export const syncProjects = async (token) => {
  try {
    const data = await apiRequest('/projects', { token });
    if (Array.isArray(data)) {
      return replaceCollection('projects', data);
    }
  } catch {
    // Offline fallback
  }
  return localProjects.list();
};

export const createProject = async (payload, token) => {
  try {
    const created = await apiRequest('/projects', {
      method: 'POST',
      token,
      body: {
        ...payload,
        spent: Number(payload.spent) || 0
      }
    });
    if (created && created.id) {
      upsertCollectionItem('projects', created);
      return await syncProjects(token);
    }
  } catch {
    // Offline fallback: store locally so user doesn't lose work
    localProjects.create(payload);
  }
  return localProjects.list();
};

export const updateProject = async (projectId, payload, token) => {
  try {
    const updated = await apiRequest(`/projects/${projectId}`, {
      method: 'PUT',
      token,
      body: payload
    });
    if (updated && updated.id) {
      upsertCollectionItem('projects', updated);
      return await syncProjects(token);
    }
  } catch {
    // Offline fallback
    localProjects.update(projectId, payload);
  }
  return localProjects.list();
};

export const deleteProject = async (projectId, token) => {
  try {
    await apiRequest(`/projects/${projectId}`, {
      method: 'DELETE',
      token
    });
    localProjects.delete(projectId);
    return await syncProjects(token);
  } catch {
    // Offline fallback
    localProjects.delete(projectId);
  }
  return localProjects.list();
};

export const getProjectSpentDetails = (projectId) => localProjects.getSpentDetails(projectId);

export const syncProjectExpenses = async (projectId, token) => {
  if (!projectId) return [];
  try {
    const data = await apiRequest(`/projects/${projectId}/expenses`, { token });
    if (Array.isArray(data)) {
      return replaceScopedCollection('expenses', 'projectId', projectId, data);
    }
  } catch {
    // Offline fallback
  }
  return [];
};

export const recordProjectExpense = async (projectId, expense, token) => {
  try {
    const created = await apiRequest(`/projects/${projectId}/expenses`, {
      method: 'POST',
      token,
      body: expense
    });
    if (created && created.id) {
      upsertCollectionItem('expenses', created);
      await syncProjectExpenses(projectId, token);
      await syncProjects(token);
      return created;
    }
  } catch {
    // Offline fallback
  }
  return localProjects.recordExpense(projectId, expense);
};
