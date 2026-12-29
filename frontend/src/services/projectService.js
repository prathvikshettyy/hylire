import { apiRequest } from './api';
import { localProjects, syncCollection } from '../utils/localStore';

export const getLocalProjects = () => localProjects.list();

export const syncProjects = async (token) => {
  const local = localProjects.list();
  try {
    const data = await apiRequest('/projects', { token });
    if (Array.isArray(data)) {
      return syncCollection('projects', data);
    }
  } catch {
    // Offline fallback
  }
  return local;
};

export const createProject = async (payload, token) => {
  const newProj = localProjects.create(payload);
  try {
    await apiRequest('/projects', {
      method: 'POST',
      token,
      body: {
        ...payload,
        id: newProj.id,
        spent: newProj.spent || 0
      }
    });
  } catch {
    // Offline fallback: saved in localStore
  }
  return localProjects.list();
};

export const updateProject = async (projectId, payload, token) => {
  localProjects.update(projectId, payload);
  try {
    await apiRequest(`/projects/${projectId}`, {
      method: 'PUT',
      token,
      body: payload
    });
  } catch {
    // Offline fallback
  }
  return localProjects.list();
};

export const deleteProject = async (projectId, token) => {
  localProjects.delete(projectId);
  try {
    await apiRequest(`/projects/${projectId}`, {
      method: 'DELETE',
      token
    });
  } catch {
    // Offline fallback
  }
  return localProjects.list();
};

export const getProjectSpentDetails = (projectId) => localProjects.getSpentDetails(projectId);

export const recordProjectExpense = async (projectId, expense, token) => {
  const newExpense = localProjects.recordExpense(projectId, expense);
  try {
    const updatedDet = localProjects.getSpentDetails(projectId);
    await apiRequest(`/projects/${projectId}`, {
      method: 'PUT',
      token,
      body: { spent: updatedDet.spent }
    });
  } catch {
    // Offline fallback
  }
  return newExpense;
};
