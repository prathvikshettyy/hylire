const projectService = require('./project.service');
const { validateCreateProject } = require('./project.validation');

const projectController = {
  async list(req, res) {
    const { clientId } = req.query;
    try {
      const list = await projectService.listProjects({ clientId });
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    const validationError = validateCreateProject(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const newProj = await projectService.createProject(req.body);
      res.status(201).json(newProj);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    const { id } = req.params;
    try {
      const updated = await projectService.updateProject(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    const { id } = req.params;
    try {
      const success = await projectService.deleteProject(id);
      if (!success) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json({ message: 'Project deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async listSites(req, res) {
    const { id } = req.params;
    try {
      const sitesList = await projectService.getProjectSites(id);
      res.json(sitesList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async listExpenses(req, res) {
    const { id } = req.params;
    try {
      const list = await projectService.listProjectExpenses(id);
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async addExpense(req, res) {
    const { id } = req.params;
    try {
      const amount = Number(req.body?.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Expense amount must be a positive number.' });
      }
      const created = await projectService.addProjectExpense(id, req.body);
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = projectController;
