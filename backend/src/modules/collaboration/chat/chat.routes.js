const express = require('express');
const chatController = require('./chat.controller');

const router = express.Router();

router.get('/project/:projectId', chatController.listByProject);
router.post('/send', chatController.send);

module.exports = router;
