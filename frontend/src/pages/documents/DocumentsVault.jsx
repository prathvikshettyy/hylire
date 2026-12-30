import React, { useState, useMemo, useEffect } from 'react';
import { FolderOpen, CheckCircle2, X } from 'lucide-react';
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

  useEffect(() => {
    if (!msg) return undefined;
    const timer = window.setTimeout(() => setMsg(''), 4000);
    return () => window.clearTimeout(timer);
  }, [msg]);

  const counts = useMemo(() => {
    const c = {
      all: documents.length,
      drawings: 0,
      contracts: 0,
      safety: 0
    };
    documents.forEach((d) => {
      if (d.category === 'Blueprints' || d.category === 'Structural') c.drawings += 1;
      else if (d.category === 'Contracts' || d.category === 'Invoices') c.contracts += 1;
      else if (d.category === 'Safety' || d.category === 'Photos') c.safety += 1;
    });
    return c;
  }, [documents]);

  const handleUpload = async (payload) => {
    setMsg('');
    await addDocument(payload);
    setMsg('File uploaded and archived in the Document Vault.');
  };

  const confirmDelete = async () => {
    if (!docToDelete) return;
    await removeDocument(docToDelete.id);
    setDocToDelete(null);
    setMsg('Document permanently removed from vault.');
  };

  return (
    <div className="main-view ops-view">
      {/* Header */}
      <header className="ops-header">
        <div className="ops-header-copy">
          <span className="dash-eyebrow">Project Documentation</span>
          <h1 className="dash-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FolderOpen size={26} strokeWidth={1.85} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
            <span>Document Vault</span>
          </h1>
          <p className="dash-subtitle">
            Centralized cloud archive for blueprints, structural drawings, vendor contracts, invoices, and site records.
          </p>
        </div>

        <div className="ops-header-actions">
          <select
            className="ops-select-compact"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            aria-label="Active project"
            style={{ minWidth: 190, height: 39 }}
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
      </header>

      {/* Overview Strip */}
      <section className="ops-summary-grid" aria-label="Document vault summary">
        <div className="ops-summary-card">
          <span className="ops-summary-label">Total Documents</span>
          <span className="ops-summary-value is-copper">{counts.all}</span>
          <span className="ops-summary-sub">Archived for selected project</span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Drawings &amp; CAD</span>
          <span className="ops-summary-value">{counts.drawings}</span>
          <span className="ops-summary-sub">Blueprints &amp; structural plans</span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Contracts &amp; BOQ</span>
          <span className="ops-summary-value">{counts.contracts}</span>
          <span className="ops-summary-sub">Vendor agreements &amp; invoices</span>
        </div>
        <div className="ops-summary-card">
          <span className="ops-summary-label">Safety &amp; Site Media</span>
          <span className="ops-summary-value">{counts.safety}</span>
          <span className="ops-summary-sub">Compliance &amp; photographs</span>
        </div>
      </section>

      {/* Success Banner */}
      {msg && (
        <div className="ops-banner is-success" role="status">
          <span className="ops-banner-main">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{msg}</span>
          </span>
          <button
            type="button"
            onClick={() => setMsg('')}
            className="ops-banner-close"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Main Grid: Upload Panel + Document Browser */}
      <div className="doc-grid">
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

      {/* In-App Preview Modal */}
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
