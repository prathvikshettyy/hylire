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
  ShieldCheck
} from 'lucide-react';
import SearchBar from '../../components/common/SearchBar';
import { DOCUMENT_CATEGORIES } from '../../utils/constants';

const getFileIcon = (fileType = '', category = '') => {
  if (fileType.includes('image') || category === 'Photos') {
    return <ImageIcon size={18} color="#38bdf8" />;
  }
  if (fileType.includes('pdf') || category === 'Blueprints') {
    return <FileText size={18} color="#ef4444" />;
  }
  if (fileType.includes('sheet') || fileType.includes('csv') || category === 'Invoices') {
    return <FileSpreadsheet size={18} color="#10b981" />;
  }
  if (category === 'Safety') {
    return <ShieldCheck size={18} color="#f59e0b" />;
  }
  return <FileCode size={18} color="var(--primary-color)" />;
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
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.category && doc.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="card">
      {/* Search Bar */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search archived files by title or category..."
          containerStyle={{ flex: 1, minWidth: 200 }}
        />
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {DOCUMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onCategoryChange(cat.id)}
            style={{
              padding: '6px 12px',
              fontSize: '0.78rem',
              borderRadius: 20,
              cursor: 'pointer',
              border: '1px solid',
              borderColor: selectedCategory === cat.id ? 'var(--primary-color)' : 'var(--border-color)',
              background: selectedCategory === cat.id ? 'rgba(234, 88, 12, 0.15)' : 'rgba(255,255,255,0.02)',
              color: selectedCategory === cat.id ? 'var(--primary-color)' : 'var(--text-muted)',
              fontWeight: selectedCategory === cat.id ? 600 : 400
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Documents List */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading project vault files...
        </div>
      ) : filteredDocs.length === 0 ? (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <FolderOpen size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <h4 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>No documents found</h4>
          <p style={{ fontSize: '0.85rem', marginTop: 4 }}>
            {searchQuery
              ? 'No files match your search query.'
              : 'Upload real blueprints, contracts, or inspection photos using the left panel.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: 12,
                gap: 14,
                transition: 'all 0.2s',
                flexWrap: 'wrap'
              }}
            >
              {/* File Icon & Meta */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, overflow: 'hidden', flex: 1, minWidth: 200 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {getFileIcon(doc.fileType, doc.category)}
                </div>

                <div style={{ overflow: 'hidden' }}>
                  <div
                    style={{
                      fontSize: '0.92rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {doc.name}
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 3, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        color: 'var(--primary-color)',
                        background: 'rgba(234, 88, 12, 0.1)',
                        padding: '1px 6px',
                        borderRadius: 4
                      }}
                    >
                      {doc.category || 'General'}
                    </span>
                    <span>{doc.fileSize || '150 KB'}</span>
                    <span>
                      Uploaded by: <strong>{doc.uploadedBy}</strong>
                    </span>
                    {doc.createdAt && <span>{new Date(doc.createdAt).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => onPreview(doc)}
                  className="btn-secondary"
                  style={{ padding: '7px 10px', borderRadius: 8, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}
                  title="Preview in app"
                >
                  <Eye size={15} />
                  <span>Preview</span>
                </button>

                <a
                  href={doc.fileUrl}
                  download={doc.name}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                  style={{
                    padding: '7px 10px',
                    borderRadius: 8,
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    textDecoration: 'none'
                  }}
                  title="Download file"
                >
                  <Download size={15} />
                  <span>Download</span>
                </a>

                <button
                  type="button"
                  onClick={() => onDelete(doc)}
                  className="btn-secondary"
                  style={{ padding: '7px 10px', borderRadius: 8, color: 'var(--color-error)' }}
                  title="Delete document"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentList;
