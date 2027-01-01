import { apiRequest } from './api';
import { computeDashboardStats, replaceCollection } from '../utils/localStore';

export const getLocalDashboardStats = () => computeDashboardStats();

export const fetchDashboardStats = async (token) => {
  try {
    const [projData, sitesData, statsData] = await Promise.all([
      apiRequest('/projects', { token }),
      apiRequest('/sites', { token }),
      apiRequest('/monitoring/stats', { token })
    ]);
    if (Array.isArray(projData)) replaceCollection('projects', projData);
    if (Array.isArray(sitesData)) replaceCollection('sites', sitesData);
    if (statsData && typeof statsData.totalProjects !== 'undefined') {
      return statsData;
    }
  } catch {
    // Offline fallback
  }

  return computeDashboardStats();
};
