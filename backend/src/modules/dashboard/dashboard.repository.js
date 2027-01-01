const projectRepository = require('../projects/project.repository');
const expenseRepository = require('../projects/expense.repository');
const siteRepository = require('../construction-sites/site.repository');
const taskRepository = require('../tasks/task.repository');
const estimationRepository = require('../estimation/estimation.repository');

const dashboardRepository = {
  getAllProjects: () => projectRepository.list(),
  getAllSites: () => siteRepository.list(),
  getProjectSites: (projectId) => siteRepository.list({ projectId }),
  getAllTasks: () => taskRepository.list(),
  getProjectBricks: (projectId) => estimationRepository.brickEstimations.listByProject(projectId),
  getProjectMaterials: (projectId) => estimationRepository.materials.listByProject(projectId),
  getProjectCosts: (projectId) => estimationRepository.costEstimations.listByProject(projectId),
  getProjectExpenses: (projectId) => expenseRepository.listByProject(projectId)
};

module.exports = dashboardRepository;
