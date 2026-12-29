import { apiRequest } from './api';
import { computeDashboardStats, syncCollection } from '../utils/localStore';

export const getLocalDashboardStats = () => computeDashboardStats();

export const fetchDashboardStats = async (token) => {
  try {
    const projData = await apiRequest('/projects', { token });
    if (Array.isArray(projData)) {
      syncCollection('projects', projData);
    }
  } catch {
    // Offline fallback
  }

  const localData = computeDashboardStats();

  try {
    const data = await apiRequest('/monitoring/stats', { token });
    if (
      data &&
      typeof data.totalProjects !== 'undefined' &&
      data.totalProjects >= localData.totalProjects
    ) {
      return data;
    }
  } catch {
    // Offline fallback
  }

  return computeDashboardStats();
};
