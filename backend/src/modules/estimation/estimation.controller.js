const estimationService = require('./estimation.service');
const {
  validateBricks,
  resolveConcreteVolume,
  validatePlaster,
  validateSteel,
  validateTiling,
  validateCost
} = require('./estimation.validation');

const estimationController = {
  async bricks(req, res) {
    const validationError = validateBricks(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = await estimationService.estimateBricks(req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async materials(req, res) {
    const { error: validationError, volume } = resolveConcreteVolume(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = await estimationService.estimateMaterials(req.body, volume);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async plaster(req, res) {
    const validationError = validatePlaster(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = estimationService.estimatePlaster(req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async steel(req, res) {
    const validationError = validateSteel(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = estimationService.estimateSteel(req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async tiling(req, res) {
    const validationError = validateTiling(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = estimationService.estimateTiling(req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async cost(req, res) {
    const validationError = validateCost(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    try {
      const data = await estimationService.estimateCost(req.body);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async aiEstimate(req, res) {
    try {
      const result = await estimationService.estimateAi(req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getByProject(req, res) {
    try {
      const { projectId } = req.params;
      const { siteId } = req.query;
      const data = await estimationService.getProjectEstimations(projectId, siteId);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    try {
      const { type, id } = req.params;
      const success = await estimationService.deleteEstimation(type, id);
      res.json({ success, message: `${type} estimation deleted` });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = estimationController;
