import React from 'react';
import {
  FileText,
  Download,
  Trash2,
  Eye,
  FolderOpen,
  Image as ImageIcon,
  FileSpreadsheet,
  FileCode,
  ShieldCheck,
  Search,
  X
} from 'lucide-react';
import { DOCUMENT_CATEGORIES } from '../../utils/constants';

const getFileVisual = (fileType = '', category = '') => {
  const ft = String(fileType || '').toLowerCase();
  if (ft.includes('image') || category === 'Photos') {
    return { Icon: ImageIcon, cls: 'is-img', label: 'IMG' };
  }
  if (ft.includes('pdf') || category === 'Blueprints') {
    return { Icon: FileText, cls: 'is-pdf', label: 'PDF' };
  }
  if (ft.includes('sheet') || ft.includes('csv') || category === 'Invoices') {
    return { Icon: FileSpreadsheet, cls: 'is-sheet', label: 'SHEET' };
  }
  if (category === 'Safety') {
    return { Icon: ShieldCheck, cls: 'is-safety', label: 'SAFETY' };
  }
  return { Icon: FileCode, cls: 'is-default', label: 'DOC' };
};

const DocumentList = ({
  documents = [],
  loading,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onPreview,
  onDelete
}) => {
  const categoryCounts = DOCUMENT_CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] =
      cat.id === 'all'
        ? documents.length
        : documents.filter((d) => d.category === cat.id).length;
    return acc;
  }, {});

  const q = searchQuery.trim().toLowerCase();
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      !q ||
      String(doc.name || '').toLowerCase().includes(q) ||
      String(doc.category || '').toLowerCase().includes(q) ||
      String(doc.uploadedBy || '').toLowerCase().includes(q);
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const clearFilters = () => {
    onSearchChange('');
    onCategoryChange('all');
  };

  return (
    <section className="doc-panel" aria-label="Archived documents">
      {/* Search Bar */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="ops-search-wrap" style={{ maxWidth: 'none' }}>
          <Search size={15} className="ops-search-icon" aria-hidden="true" />
          <input
            type="search"
            className="ops-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search files by title, category, or uploader..."
            aria-label="Search documents"
          />
          {searchQuery && (
            <button
              type="button"
              className="ops-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
        {(searchQuery || selectedCategory !== 'all') && (
          <button type="button" className="dash-btn-outline" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="doc-cats" role="tablist" aria-label="Filter documents by category">
        {DOCUMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat.id}
            className={`doc-cat-btn ${selectedCategory === cat.id ? 'is-active' : ''}`}
            onClick={() => onCategoryChange(cat.id)}
          >
            <span>{cat.label}</span>
            <span className="doc-cat-count">{categoryCounts[cat.id]}</span>
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="ops-results-meta">
        <span>
          Showing {filteredDocs.length} of {documents.length}{' '}
          {documents.length === 1 ? 'document' : 'documents'}
        </span>
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="dash-empty">
          <FolderOpen size={28} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">Loading project vault files…</p>
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="dash-empty">
          <FolderOpen size={30} strokeWidth={1.5} aria-hidden="true" />
          <p className="dash-empty-title">
            {documents.length === 0 ? 'No documents uploaded yet' : 'No matching documents'}
          </p>
          <p className="dash-empty-desc">
            {documents.length === 0
              ? 'Upload blueprints, contracts, structural drawings, or inspection photos using the upload panel.'
              : 'Try adjusting your search query or selecting a different category.'}
          </p>
          {(searchQuery || selectedCategory !== 'all') && (
            <button type="button" className="dash-btn-outline" onClick={clearFilters} style={{ marginTop: 6 }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="doc-list">
          {filteredDocs.map((doc) => {
            const { Icon, cls, label } = getFileVisual(doc.fileType, doc.category);
            return (
              <article key={doc.id} className="doc-row">
                <div className="doc-row-main">
                  <div className={`doc-type-icon ${cls}`} aria-hidden="true">
                    <Icon size={18} strokeWidth={1.85} />
                  </div>

                  <div className="doc-row-info">
                    <div className="doc-row-name" title={doc.name}>
                      {doc.name}
                    </div>
                    <div className="doc-row-meta">
                      <span className="dash-pill is-copper" style={{ fontSize: '0.62rem', padding: '1px 7px' }}>
                        {doc.category || 'General'}
                      </span>
                      <span>{label}</span>
                      <span>{doc.fileSize || '—'}</span>
                      <span>
                        By <strong>{doc.uploadedBy || 'Unknown'}</strong>
                      </span>
                      {doc.createdAt && (
                        <span>
                          {new Date(doc.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="doc-row-actions">
                  <button
                    type="button"
                    onClick={() => onPreview(doc)}
                    className="dash-btn-outline"
                    title="Preview in app"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Preview</span>
                  </button>

                  <a
                    href={doc.fileUrl}
                    download={doc.name}
                    target="_blank"
                    rel="noreferrer"
                    className="dash-btn-outline"
                    title="Download file"
                  >
                    <Download size={14} aria-hidden="true" />
                    <span>Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onDelete(doc)}
                    className="ops-btn-danger-ghost"
                    style={{ padding: '6px 9px' }}
                    title="Delete document"
                    aria-label={`Delete ${doc.name}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default DocumentList;
