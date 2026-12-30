import React from 'react';
import { FileText, Download, ExternalLink, X } from 'lucide-react';
import Modal from '../../components/common/Modal';

const DocumentPreview = ({ document: doc, onClose }) => {
  if (!doc) return null;

  return (
    <Modal isOpen={Boolean(doc)} onClose={onClose} maxWidth={920} zIndex={1000}>
      <div className="doc-preview-shell">
        <header className="doc-preview-head">
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--weight-semibold)',
                color: 'var(--text-primary)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {doc.name}
            </h3>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {doc.category || 'General'} · {doc.fileSize || '—'}
              {doc.uploadedBy ? ` · Uploaded by ${doc.uploadedBy}` : ''}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
            <a
              href={doc.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="dash-btn-outline"
            >
              <ExternalLink size={13} aria-hidden="true" />
              <span>Open</span>
            </a>
            <a
              href={doc.fileUrl}
              download={doc.name}
              className="dash-btn-copper"
              style={{ padding: '6px 12px', fontSize: 'var(--text-xs)' }}
            >
              <Download size={13} aria-hidden="true" />
              <span>Download</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="ops-modal-close"
              aria-label="Close preview"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        <div className="doc-preview-body">
          {doc.fileType?.includes('image') ? (
            <img
              src={doc.fileUrl}
              alt={doc.name}
              style={{
                maxWidth: '100%',
                maxHeight: '70vh',
                borderRadius: 'var(--radius-md)',
                objectFit: 'contain',
                border: '1px solid var(--border-color)'
              }}
            />
          ) : doc.fileType?.includes('pdf') ? (
            <iframe
              src={doc.fileUrl}
              title={doc.name}
              style={{
                width: '100%',
                height: '70vh',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                background: '#fff'
              }}
            />
          ) : (
            <div className="dash-empty" style={{ maxWidth: 460 }}>
              <FileText size={40} strokeWidth={1.5} aria-hidden="true" />
              <p className="dash-empty-title">Preview unavailable for this file type</p>
              <p className="dash-empty-desc">
                This file is archived in the vault. Download it to inspect in your native viewer.
              </p>
              <a
                href={doc.fileUrl}
                download={doc.name}
                className="dash-btn-copper"
                style={{ marginTop: 8 }}
              >
                <Download size={14} aria-hidden="true" />
                <span>Download File</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default DocumentPreview;
