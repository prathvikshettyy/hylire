const projectRepository = require('./project.repository');
const expenseRepository = require('./expense.repository');
const siteRepository = require('../construction-sites/site.repository');

const projectService = {
  async listProjects({ clientId } = {}) {
    return projectRepository.list({ clientId });
  },

  async createProject({ id, name, description, clientId, budget, startDate, endDate, spent }) {
    const newProj = await projectRepository.create({
      id: id || undefined,
      name,
      description: description || '',
      clientId: clientId || null,
      budget: budget !== undefined ? parseFloat(budget) : 0,
      spent: spent !== undefined ? parseFloat(spent) : 0,
      startDate: startDate || '',
      endDate: endDate || '',
      status: 'planning'
    });

    const existingSites = await siteRepository.list({ projectId: newProj.id });
    if (!existingSites || existingSites.length === 0) {
      await siteRepository.create({
        projectId: newProj.id,
        name: `${name} - Main Site`,
        address: 'Primary Project Site',
        status: 'active'
      });
    }

    return newProj;
  },

  async updateProject(id, body) {
    const updates = { ...body };
    if (updates.budget !== undefined) updates.budget = parseFloat(updates.budget) || 0;
    if (updates.spent !== undefined) updates.spent = parseFloat(updates.spent) || 0;
    return projectRepository.update(id, updates);
  },

  async deleteProject(id) {
    return projectRepository.delete(id);
  },

  async getProjectSites(projectId) {
    return siteRepository.list({ projectId });
  },

  async listProjectExpenses(projectId) {
    return expenseRepository.listByProject(projectId);
  },

  async addProjectExpense(projectId, body) {
    const created = await expenseRepository.create(projectId, body);
    const expenses = await expenseRepository.listByProject(projectId);
    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const proj = await projectRepository.findById(projectId);
    if (proj) {
      const nextSpent = Math.max(Number(proj.spent) || 0, totalExpenses);
      await projectRepository.update(projectId, { spent: nextSpent });
    }
    return created;
  }
};

module.exports = projectService;
