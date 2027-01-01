const dashboardRepository = require('./dashboard.repository');

const isTaskDone = (t) => {
  const st = String(t?.status || '').toLowerCase();
  const sg = String(t?.stage || '').toLowerCase();
  return st === 'done' || st === 'completed' || sg === 'done' || sg === 'completed';
};

const isTaskInProgress = (t) => {
  const st = String(t?.status || t?.stage || '').toLowerCase();
  return st === 'in-progress' || st === 'in_progress';
};

const dashboardService = {
  async getProjectMonitoring(projectId) {
    const projectSites = await dashboardRepository.getProjectSites(projectId);
    const allTasks = await dashboardRepository.getAllTasks();

    const projectSiteIds = projectSites.map((s) => s.id);
    const projectTasks = allTasks.filter((t) => projectSiteIds.includes(t.siteId));

    const total = projectTasks.length;
    const completed = projectTasks.filter(isTaskDone).length;
    const inProgress = projectTasks.filter(isTaskInProgress).length;
    const todo = projectTasks.filter((t) => String(t.status || t.stage || 'todo').toLowerCase() === 'todo').length;

    return {
      projectId,
      totalSites: projectSites.length,
      totalTasks: total,
      completedTasks: completed,
      inProgressTasks: inProgress,
      todoTasks: todo,
      completionPercentage: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  },

  async getStats() {
    const allProjects = await dashboardRepository.getAllProjects();
    const allSites = await dashboardRepository.getAllSites();
    const allTasks = await dashboardRepository.getAllTasks();

    const activeSites = allSites.filter((s) => String(s.status || '').toLowerCase() === 'active').length;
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
    const projectComparison = await Promise.all(
      allProjects.map(async (p) => {
        const bricks = await dashboardRepository.getProjectBricks(p.id);
        const mats = await dashboardRepository.getProjectMaterials(p.id);
        const costs = await dashboardRepository.getProjectCosts(p.id);
        const expenses = await dashboardRepository.getProjectExpenses(p.id);

        const brickSum = bricks.reduce((s, b) => s + (parseFloat(b.totalCost || b.totalEstimatedCost) || 0), 0);
        const matSum = mats.reduce((s, m) => s + (parseFloat(m.totalCost) || 0), 0);
        const costSum = costs.reduce((s, c) => s + (parseFloat(c.totalEstimatedCost || c.totalCost) || 0), 0);
        const expenseSum = expenses.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
        const manualSpent = parseFloat(p.spent) || 0;
        const totalSpent = Math.max(brickSum + matSum + costSum + expenseSum, manualSpent);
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
      })
    );

    const totalSpent = totalAllSpent;
    const remainingBudget = Math.max(0, totalBudget - totalSpent);
    const budgetUtilizationPercent =
      totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIdx = new Date().getMonth();
    const displayMonths = [];
    for (let i = 7; i >= 0; i -= 1) {
      const mIdx = (currentMonthIdx - i + 12) % 12;
      displayMonths.push(monthNames[mIdx]);
    }

    const monthlyMap = {};
    displayMonths.forEach((m) => {
      monthlyMap[m] = 0;
    });

    for (const p of allProjects) {
      const bricks = await dashboardRepository.getProjectBricks(p.id);
      const mats = await dashboardRepository.getProjectMaterials(p.id);
      const costs = await dashboardRepository.getProjectCosts(p.id);
      const expenses = await dashboardRepository.getProjectExpenses(p.id);

      expenses.forEach((e) => {
        const d = new Date(e.date || e.createdAt || Date.now());
        const mName = monthNames[d.getMonth()];
        if (monthlyMap[mName] !== undefined) {
          monthlyMap[mName] += (parseFloat(e.amount) || 0) / 100000;
        }
      });

      bricks.forEach((b) => {
        const d = new Date(b.createdAt || Date.now());
        const mName = monthNames[d.getMonth()];
        if (monthlyMap[mName] !== undefined) {
          monthlyMap[mName] += (parseFloat(b.totalCost || b.totalEstimatedCost) || 0) / 100000;
        }
      });

      mats.forEach((m) => {
        const d = new Date(m.createdAt || Date.now());
        const mName = monthNames[d.getMonth()];
        if (monthlyMap[mName] !== undefined) {
          monthlyMap[mName] += (parseFloat(m.totalCost) || 0) / 100000;
        }
      });

      costs.forEach((c) => {
        const d = new Date(c.createdAt || Date.now());
        const mName = monthNames[d.getMonth()];
        if (monthlyMap[mName] !== undefined) {
          monthlyMap[mName] += (parseFloat(c.totalEstimatedCost || c.totalCost) || 0) / 100000;
        }
      });
    }

    const totalAllocatedLakhs = parseFloat((totalBudget / 100000).toFixed(2));
    const avgMonthlyBudget =
      displayMonths.length > 0 ? parseFloat((totalAllocatedLakhs / displayMonths.length).toFixed(2)) : 0;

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
      totalSpent,
      remainingBudget,
      budgetUtilizationPercent,
      siteStats,
      projectComparison,
      monthlyExpenditure
    };
  }
};

module.exports = dashboardService;
