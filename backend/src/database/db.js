const authRepository = require('../modules/authentication/auth.repository');
const projectRepository = require('../modules/projects/project.repository');
const siteRepository = require('../modules/construction-sites/site.repository');
const taskRepository = require('../modules/tasks/task.repository');
const estimationRepository = require('../modules/estimation/estimation.repository');
const documentRepository = require('../modules/documents/document.repository');
const chatRepository = require('../modules/collaboration/chat/chat.repository');
const collaborationRepository = require('../modules/collaboration/collaboration.repository');

module.exports = {
  users: authRepository,
  projects: projectRepository,
  sites: siteRepository,
  tasks: taskRepository,
  materials: estimationRepository.materials,
  brickEstimations: estimationRepository.brickEstimations,
  costEstimations: estimationRepository.costEstimations,
  aiEstimations: estimationRepository.aiEstimations,
  documents: documentRepository,
  chat: chatRepository,
  projectUpdates: collaborationRepository
};
