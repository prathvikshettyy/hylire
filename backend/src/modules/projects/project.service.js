const projectRepository = require('./project.repository');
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
    let updated = await projectRepository.update(id, updates);
    if (!updated) {
      updated = await projectRepository.create({ id, ...updates });
    }
    return updated;
  },

  async deleteProject(id) {
    return projectRepository.delete(id);
  },

  async getProjectSites(projectId) {
    return siteRepository.list({ projectId });
  }
};

module.exports = projectService;
