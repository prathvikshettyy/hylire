import React, { useState } from 'react';
import { FolderOpen, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDocuments } from '../../hooks/useDocuments';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import DocumentUpload from './DocumentUpload';
import DocumentList from './DocumentList';
import DocumentPreview from './DocumentPreview';

const DocumentsVault = () => {
  const { user } = useAuth();
  const {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    documents,
    loading,
    addDocument,
    removeDocument
  } = useDocuments();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [msg, setMsg] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);

  const handleUpload = async (payload) => {
    setMsg('');
    await addDocument(payload);
    setMsg('File uploaded and securely archived in the Document Vault!');
  };

  const confirmDelete = async () => {
    if (!docToDelete) return;
    await removeDocument(docToDelete.id);
    setDocToDelete(null);
    setMsg('Document permanently removed from vault.');
  };

  return (
    <div className="main-view" style={{ maxWidth: 1280 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="header-title" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: 10 }}>
            <FolderOpen size={28} color="var(--primary-color)" /> Project Document Vault
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Real connected cloud file storage for architectural blueprints, structural drawings, contracts, and BOQs
          </p>
        </div>

        {/* Project Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Active Project:</span>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 260 }}
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            {projects.length === 0 ? (
              <option value="">No projects available</option>
            ) : (
              projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Success Notification */}
      {msg && (
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            padding: '12px 18px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <CheckCircle2 size={18} />
          <span>{msg}</span>
        </div>
      )}

      {/* Main Grid: Upload Sidebar + Document Browser */}
      <div className="split-grid-documents">
        <DocumentUpload
          selectedProjectId={selectedProjectId}
          user={user}
          documentsCount={documents.length}
          onUpload={handleUpload}
        />

        <DocumentList
          documents={documents}
          loading={loading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onPreview={setPreviewDoc}
          onDelete={setDocToDelete}
        />
      </div>

      {/* In-App Document Preview Modal */}
      <DocumentPreview document={previewDoc} onClose={() => setPreviewDoc(null)} />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(docToDelete)}
        title="Delete Document"
        message={`Are you sure you want to permanently delete "${docToDelete?.name || 'this document'}"?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDocToDelete(null)}
      />
    </div>
  );
};

export default DocumentsVault;
