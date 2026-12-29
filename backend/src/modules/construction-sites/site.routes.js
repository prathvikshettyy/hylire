const express = require('express');
const siteController = require('./site.controller');

const router = express.Router();

router.get('/', siteController.list);
router.post('/', siteController.create);
router.put('/:id', siteController.update);
router.delete('/:id', siteController.remove);

module.exports = router;
