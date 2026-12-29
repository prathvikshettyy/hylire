import { apiRequest } from './api';
import { localDocuments, syncCollection } from '../utils/localStore';

export const getLocalDocuments = (projectId) =>
  projectId ? localDocuments.listByProject(projectId) : [];

export const syncDocumentsByProject = async (projectId, token) => {
  if (!projectId) return [];
  const local = localDocuments.listByProject(projectId);
  try {
    const data = await apiRequest(`/documents/project/${projectId}`, { token });
    if (Array.isArray(data)) {
      const merged = syncCollection('documents', data);
      return merged.filter((d) => d.projectId === projectId);
    }
  } catch {
    // Offline fallback
  }
  return local;
};

export const uploadDocument = async (payload, token) => {
  localDocuments.create(payload);
  try {
    await apiRequest('/documents/upload', {
      method: 'POST',
      token,
      body: payload
    });
  } catch {
    // Offline fallback
  }
  return localDocuments.listByProject(payload.projectId);
};

export const deleteDocument = async (docId, projectId, token) => {
  localDocuments.delete(docId);
  try {
    await apiRequest(`/documents/${docId}`, {
      method: 'DELETE',
      token
    });
  } catch {
    // Offline fallback
  }
  return localDocuments.listByProject(projectId);
};
