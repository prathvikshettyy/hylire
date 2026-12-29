const collaborationService = require('./collaboration.service');

const collaborationController = {
  async listUpdates(req, res) {
    try {
      const { projectId } = req.query;
      const list = await collaborationService.listUpdates({ projectId });
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async createUpdate(req, res) {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message content is required' });
      }
      const newUpd = await collaborationService.createUpdate(req.body);
      res.status(201).json(newUpd);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async deleteUpdate(req, res) {
    try {
      const success = await collaborationService.deleteUpdate(req.params.id);
      res.json({ success, message: 'Update removed' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = collaborationController;
