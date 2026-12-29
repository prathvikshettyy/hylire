const siteService = require('./site.service');
const { validateCreateSite } = require('./site.validation');

const siteController = {
  async list(req, res) {
    const { projectId, engineerId } = req.query;
    try {
      const list = await siteService.listSites({ projectId, engineerId });
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    const validationError = validateCreateSite(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const newSite = await siteService.createSite(req.body);
      res.status(201).json(newSite);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async update(req, res) {
    const { id } = req.params;
    try {
      const updated = await siteService.updateSite(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Site not found' });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    const { id } = req.params;
    try {
      const success = await siteService.deleteSite(id);
      if (!success) {
        return res.status(404).json({ error: 'Site not found' });
      }
      res.json({ message: 'Site deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = siteController;
