const documentService = require('./document.service');
const { validateUploadDocument } = require('./document.validation');

const documentController = {
  async listByProject(req, res) {
    const { projectId } = req.params;
    try {
      const docList = await documentService.listByProject(projectId);
      res.json(docList);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async upload(req, res) {
    const validationError = validateUploadDocument(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const newDoc = await documentService.uploadDocument(req.body);
      res.status(201).json({
        message: 'Real document uploaded and stored in vault successfully',
        document: newDoc
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async remove(req, res) {
    const { id } = req.params;
    try {
      const success = await documentService.deleteDocument(id);
      res.json({ success, message: 'Document deleted from vault' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = documentController;
