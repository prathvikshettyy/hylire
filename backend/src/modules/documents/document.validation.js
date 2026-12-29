const validateUploadDocument = ({ projectId, name }) => {
  if (!projectId || !name) {
    return 'Project ID and document name are required';
  }
  return null;
};

module.exports = {
  validateUploadDocument
};
