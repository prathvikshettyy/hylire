const express = require('express');
const estimationController = require('./estimation.controller');

const router = express.Router();

router.post('/bricks', estimationController.bricks);
router.post('/materials', estimationController.materials);
router.post('/plaster', estimationController.plaster);
router.post('/steel', estimationController.steel);
router.post('/tiling', estimationController.tiling);
router.post('/cost', estimationController.cost);
router.post('/ai-estimate', estimationController.aiEstimate);
router.get('/project/:projectId', estimationController.getByProject);
router.delete('/:type/:id', estimationController.remove);

module.exports = router;
