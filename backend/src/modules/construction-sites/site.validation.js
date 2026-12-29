const validateCreateSite = ({ projectId, name }) => {
  if (!projectId || !name) {
    return 'Project ID and Site Name are required';
  }
  return null;
};

module.exports = {
  validateCreateSite
};
