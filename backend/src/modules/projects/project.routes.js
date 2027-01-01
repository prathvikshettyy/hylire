const express = require('express');
const projectController = require('./project.controller');

const router = express.Router();

router.get('/', projectController.list);
router.post('/', projectController.create);
router.put('/:id', projectController.update);
router.delete('/:id', projectController.remove);
router.get('/:id/sites', projectController.listSites);
router.get('/:id/expenses', projectController.listExpenses);
router.post('/:id/expenses', projectController.addExpense);

module.exports = router;
