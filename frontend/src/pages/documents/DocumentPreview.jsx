import React from 'react';
import { FileText, Download, ExternalLink, X } from 'lucide-react';
import Modal from '../../components/common/Modal';

const DocumentPreview = ({ document: doc, onClose }) => {
  if (!doc) return null;

  return (
    <Modal isOpen={Boolean(doc)} onClose={onClose} maxWidth={900} zIndex={1000}>
      <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)'
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{doc.name}</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Category: {doc.category} • Size: {doc.fileSize}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <a
              href={doc.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
            >
              <ExternalLink size={14} /> Open in New Tab
            </a>
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Content Preview */}
        <div
          style={{
            padding: 20,
            overflowY: 'auto',
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 400
          }}
        >
          {doc.fileType?.includes('image') ? (
            <img
              src={doc.fileUrl}
              alt={doc.name}
              style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: 8, objectFit: 'contain' }}
            />
          ) : doc.fileType?.includes('pdf') ? (
            <iframe
              src={doc.fileUrl}
              title={doc.name}
              style={{ width: '100%', height: '70vh', border: 'none', borderRadius: 8 }}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <FileText size={64} style={{ margin: '0 auto 16px', opacity: 0.4 }} />
              <h4>Document Archived in Persistent Vault</h4>
              <p style={{ fontSize: '0.85rem', marginTop: 8 }}>
                File is stored at: <code>{doc.fileUrl}</code>
              </p>
              <a
                href={doc.fileUrl}
                download={doc.name}
                className="btn btn-primary"
                style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
              >
                <Download size={16} /> Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default DocumentPreview;
