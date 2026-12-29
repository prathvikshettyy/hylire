const express = require('express');
const collaborationController = require('./collaboration.controller');

const router = express.Router();

router.get('/', collaborationController.listUpdates);
router.post('/', collaborationController.createUpdate);
router.delete('/:id', collaborationController.deleteUpdate);

module.exports = router;
