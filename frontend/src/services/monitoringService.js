import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  mapCost,
  mapExpense,
  mapMaterial,
  mapProject,
  mapSite,
  mapTask
} from '../lib/supabaseMappers';
import { apiRequest } from './api';
import { computeDashboardStats, replaceCollection } from '../utils/localStore';

const isTaskDone = (t) => {
  const st = String(t?.status || '').toLowerCase();
  const sg = String(t?.stage || '').toLowerCase();
  return st === 'done' || st === 'completed' || sg === 'done' || sg === 'completed';
};

export const getLocalDashboardStats = () => computeDashboardStats();

export const fetchDashboardStats = async (token) => {
  if (isSupabaseConfigured && supabase) {
    const [projRes, siteRes, taskRes, matRes, costRes, expRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('sites').select('*').order('created_at', { ascending: false }),
      supabase.from('tasks').select('*'),
      supabase.from('materials').select('*'),
      supabase.from('cost_estimations').select('*'),
      supabase.from('expenses').select('*')
    ]);

    if (projRes.error) {
      console.warn('Supabase dashboard stats failed:', projRes.error.message);
      return computeDashboardStats();
    }

    const allProjects = (projRes.data || []).map(mapProject);
    const allSites = (siteRes.data || []).map(mapSite);
    const allTasks = (taskRes.data || []).map(mapTask);
    const allMaterials = (matRes.data || []).map(mapMaterial);
    const allCosts = (costRes.data || []).map(mapCost);
    const allExpenses = (expRes.data || []).map(mapExpense);

    replaceCollection('projects', allProjects);
    replaceCollection('sites', allSites);
    replaceCollection('tasks', allTasks);
    replaceCollection('materials', allMaterials);
    replaceCollection('costEstimations', allCosts);
    replaceCollection('expenses', allExpenses);

    const activeSites = allSites.filter(
      (s) => String(s.status || '').toLowerCase() === 'active'
    ).length;
    const completedTasks = allTasks.filter(isTaskDone).length;
    const totalBudget = allProjects.reduce((sum, p) => sum + (parseFloat(p.budget) || 0), 0);

    const siteStats = allSites.map((site) => {
      const siteTasks = allTasks.filter((t) => t.siteId === site.id);
      const total = siteTasks.length;
      const completed = siteTasks.filter(isTaskDone).length;
      return {
        siteId: site.id,
        name: site.name,
        status: site.status,
        totalTasks: total,
        completedTasks: completed,
        progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });

    let totalAllSpent = 0;
    const projectComparison = allProjects.map((p) => {
      const matSum = allMaterials
        .filter((m) => m.projectId === p.id)
        .reduce((s, m) => s + (parseFloat(m.totalCost) || 0), 0);
      const costSum = allCosts
        .filter((c) => c.projectId === p.id)
        .reduce((s, c) => s + (parseFloat(c.totalEstimatedCost || c.totalCost) || 0), 0);
      const expenseSum = allExpenses
        .filter((e) => e.projectId === p.id)
        .reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
      const manualSpent = parseFloat(p.spent) || 0;
      const totalSpent = Math.max(matSum + costSum + expenseSum, manualSpent);
      totalAllSpent += totalSpent;

      const rawAllocated = parseFloat(p.budget) || 0;
      const allocatedLakhs = parseFloat((rawAllocated / 100000).toFixed(2));
      const spentLakhs = parseFloat((totalSpent / 100000).toFixed(2));
      const remainingLakhs = Math.max(0, parseFloat((allocatedLakhs - spentLakhs).toFixed(2)));
      const utilizationPercent =
        rawAllocated > 0 ? Math.round((totalSpent / rawAllocated) * 100) : 0;

      return {
        id: p.id,
        name: p.name,
        allocated: allocatedLakhs,
        spent: spentLakhs,
        remaining: remainingLakhs,
        utilizationPercent,
        rawAllocated,
        rawSpent: totalSpent,
        rawRemaining: Math.max(0, rawAllocated - totalSpent),
        unit: 'Lakhs'
      };
    });

    const remainingBudget = Math.max(0, totalBudget - totalAllSpent);
    const budgetUtilizationPercent =
      totalBudget > 0 ? Math.round((totalAllSpent / totalBudget) * 100) : 0;

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const displayMonths = [];
    for (let i = 7; i >= 0; i -= 1) {
      displayMonths.push(monthNames[(currentMonthIdx - i + 12) % 12]);
    }
    const monthlyMap = {};
    displayMonths.forEach((m) => {
      monthlyMap[m] = 0;
    });

    const addEntry = (item, amt) => {
      const d = new Date(item.date || item.createdAt || Date.now());
      const mName = monthNames[d.getMonth()];
      if (monthlyMap[mName] !== undefined) {
        monthlyMap[mName] += (parseFloat(amt) || 0) / 100000;
      }
    };
    allExpenses.forEach((e) => addEntry(e, e.amount));
    allMaterials.forEach((m) => addEntry(m, m.totalCost));
    allCosts.forEach((c) => addEntry(c, c.totalEstimatedCost));

    const totalAllocatedLakhs = parseFloat((totalBudget / 100000).toFixed(2));
    const avgMonthlyBudget =
      displayMonths.length > 0
        ? parseFloat((totalAllocatedLakhs / displayMonths.length).toFixed(2))
        : 0;

    const monthlyExpenditure = displayMonths.map((month) => ({
      month,
      spent: parseFloat((monthlyMap[month] || 0).toFixed(2)),
      budget: avgMonthlyBudget
    }));

    return {
      totalProjects: allProjects.length,
      activeSites,
      totalTasks: allTasks.length,
      completedTasks,
      totalBudget,
      totalSpent: totalAllSpent,
      remainingBudget,
      budgetUtilizationPercent,
      siteStats,
      projectComparison,
      monthlyExpenditure
    };
  }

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
