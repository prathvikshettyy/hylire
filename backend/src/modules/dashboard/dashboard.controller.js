const dashboardService = require('./dashboard.service');

const dashboardController = {
  async getStats(req, res) {
    try {
      const stats = await dashboardService.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getProjectMonitoring(req, res) {
    try {
      const data = await dashboardService.getProjectMonitoring(req.params.projectId);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = dashboardController;
