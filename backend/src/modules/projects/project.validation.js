const validateCreateProject = ({ name }) => {
  if (!name) {
    return 'Project name is required';
  }
  return null;
};

module.exports = {
  validateCreateProject
};
