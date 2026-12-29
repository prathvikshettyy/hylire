const validateCreateTask = ({ siteId, name }) => {
  if (!siteId || !name) {
    return 'Site ID and Task Name are required';
  }
  return null;
};

module.exports = {
  validateCreateTask
};
