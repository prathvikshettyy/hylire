import React, { useState, useRef } from 'react';
import { Upload, HardDrive, AlertCircle } from 'lucide-react';
import { formatBytes } from '../../utils/formatters';

const DocumentUpload = ({ selectedProjectId, user, documentsCount, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [customDocName, setCustomDocName] = useState('');
  const [docCategory, setDocCategory] = useState('Blueprints');
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);

  const applyFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setCustomDocName(file.name);
    setErrorMsg('');
  };

  const handleFileChange = (e) => {
    applyFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    applyFile(e.dataTransfer?.files?.[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedProjectId) {
      setErrorMsg('Please select or create a project before uploading.');
      return;
    }
    if (!selectedFile && !customDocName.trim()) {
      setErrorMsg('Please choose a file to upload.');
      return;
    }

    setUploading(true);
    try {
      let fileDataUrl = '';
      if (selectedFile) {
        fileDataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(selectedFile);
        });
      }

      const payload = {
        projectId: selectedProjectId,
        name: customDocName || (selectedFile ? selectedFile.name : 'Document.pdf'),
        fileType: selectedFile ? selectedFile.type : 'application/pdf',
        fileSize: selectedFile ? formatBytes(selectedFile.size) : '240 KB',
        fileUrl: fileDataUrl,
        fileData: fileDataUrl,
        category: docCategory,
        uploadedBy: user ? user.fullName || user.email : 'Engineer'
      };

      await onUpload(payload);
      setSelectedFile(null);
      setCustomDocName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setErrorMsg(err?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <aside className="doc-panel" aria-label="Upload file to vault">
      <div className="est-panel-head">
        <h2 className="est-panel-title">
          <Upload size={17} strokeWidth={1.85} aria-hidden="true" />
          <span>Upload Document</span>
        </h2>
      </div>

      {errorMsg && (
        <div className="ops-banner is-error" role="alert">
          <span className="ops-banner-main">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{errorMsg}</span>
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
        <div
          role="button"
          tabIndex={0}
          className={`doc-dropzone ${selectedFile || isDragging ? 'is-active' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            accept=".pdf,.png,.jpg,.jpeg,.dwg,.dxf,.txt,.csv,.xlsx,.docx"
          />

          <span className="doc-dropzone-icon" aria-hidden="true">
            <Upload size={18} strokeWidth={1.85} />
          </span>

          {selectedFile ? (
            <>
              <div
                style={{
                  fontWeight: 'var(--weight-semibold)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--text-sm)',
                  wordBreak: 'break-word'
                }}
              >
                {selectedFile.name}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {formatBytes(selectedFile.size)} · {selectedFile.type || 'Document'}
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--primary-color)', fontWeight: 600 }}>
                Click or drop to replace
              </span>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 'var(--weight-semibold)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                Click to browse or drop file
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                PDF, PNG, JPG, CAD/DWG, Excel, Word (up to 50 MB)
              </div>
            </>
          )}
        </div>

        <div className="ops-field">
          <label htmlFor="doc-display-name" className="ops-label">
            Display Name<span className="ops-req">*</span>
          </label>
          <input
            id="doc-display-name"
            type="text"
            className="form-input"
            placeholder="e.g. Ground_Floor_Plan_Rev3.pdf"
            value={customDocName}
            onChange={(e) => {
              setCustomDocName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            required
          />
        </div>

        <div className="ops-field">
          <label htmlFor="doc-category" className="ops-label">
            Category
          </label>
          <select
            id="doc-category"
            className="form-select"
            value={docCategory}
            onChange={(e) => setDocCategory(e.target.value)}
          >
            <option value="Blueprints">Architectural Blueprints &amp; CAD</option>
            <option value="Structural">Structural &amp; RCC Drawings</option>
            <option value="Contracts">Vendor &amp; Contractor Agreements</option>
            <option value="Invoices">Invoices &amp; Bill of Quantities (BOQ)</option>
            <option value="Safety">Safety Clearances &amp; Fire NOC</option>
            <option value="Photos">Site Inspection Photos</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="dash-btn-copper"
          style={{ width: '100%', minHeight: 42 }}
        >
          {uploading ? (
            <span className="hl-btn-spinner" aria-hidden="true" />
          ) : (
            <Upload size={15} aria-hidden="true" />
          )}
          <span>{uploading ? 'Archiving File…' : 'Upload & Archive'}</span>
        </button>
      </form>

      <div className="doc-storage-card">
        <div className="doc-storage-head">
          <HardDrive size={15} style={{ color: 'var(--primary-color)' }} aria-hidden="true" />
          <span>Vault Status</span>
        </div>
        <div className="doc-storage-row">
          <span>Project Documents</span>
          <strong>{documentsCount} files</strong>
        </div>
        <div className="doc-storage-row">
          <span>Storage</span>
          <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Active</span>
        </div>
      </div>
    </aside>
  );
};

export default DocumentUpload;
