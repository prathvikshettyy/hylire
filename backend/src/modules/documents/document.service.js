const fs = require('fs');
const path = require('path');
const { PORT, UPLOADS_DOCUMENTS_DIR } = require('../../config/environment');
const documentRepository = require('./document.repository');

if (!fs.existsSync(UPLOADS_DOCUMENTS_DIR)) {
  fs.mkdirSync(UPLOADS_DOCUMENTS_DIR, { recursive: true });
}

const documentService = {
  async listByProject(projectId) {
    const docList = await documentRepository.listByProject(projectId);
    return docList || [];
  },

  async uploadDocument({ projectId, name, fileType, fileData, fileSize, category, uploadedBy }) {
    const sanitizedName = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueFileName = `${Date.now()}_${sanitizedName}`;
    const filePath = path.join(UPLOADS_DOCUMENTS_DIR, uniqueFileName);

    if (fileData && fileData.includes('base64,')) {
      const base64Content = fileData.split('base64,')[1];
      fs.writeFileSync(filePath, Buffer.from(base64Content, 'base64'));
    } else if (fileData) {
      fs.writeFileSync(filePath, fileData, 'utf-8');
    } else {
      fs.writeFileSync(
        filePath,
        `Hylire Document Vault: ${name}\nUploaded on: ${new Date().toISOString()}\nProject: ${projectId}`
      );
    }

    const savedFileUrl = `http://localhost:${PORT}/uploads/documents/${uniqueFileName}`;

    return documentRepository.create({
      projectId,
      name,
      fileUrl: savedFileUrl,
      fileType: fileType || 'application/pdf',
      fileSize: fileSize || '150 KB',
      category: category || 'General',
      uploadedBy: uploadedBy || 'Admin'
    });
  },

  async deleteDocument(id) {
    const doc = await documentRepository.findById(id);
    if (doc && doc.fileUrl) {
      try {
        const fileName = path.basename(doc.fileUrl);
        const fullPath = path.join(UPLOADS_DOCUMENTS_DIR, fileName);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (err) {
        console.warn('File removal from disk failed:', err.message);
      }
    }
    return documentRepository.delete(id);
  }
};

module.exports = documentService;
