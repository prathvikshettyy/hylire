const express = require('express');
const documentController = require('./document.controller');

const router = express.Router();

router.get('/project/:projectId', documentController.listByProject);
router.post('/upload', documentController.upload);
router.delete('/:id', documentController.remove);

module.exports = router;
