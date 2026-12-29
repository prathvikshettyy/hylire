import React, { useState, useRef } from 'react';
import { Upload, HardDrive } from 'lucide-react';
import { formatBytes } from '../../utils/formatters';

const DocumentUpload = ({ selectedProjectId, user, documentsCount, onUpload }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [customDocName, setCustomDocName] = useState('');
  const [docCategory, setDocCategory] = useState('Blueprints');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setCustomDocName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProjectId) {
      alert('Please select or create a project first.');
      return;
    }
    if (!selectedFile && !customDocName) {
      alert('Please choose a file to upload.');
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
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.1rem' }}>
        <Upload size={18} color="var(--primary-color)" /> Upload File to Vault
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--border-color)',
            borderRadius: 12,
            padding: '24px 16px',
            textAlign: 'center',
            cursor: 'pointer',
            background: selectedFile ? 'rgba(234, 88, 12, 0.05)' : 'rgba(255,255,255,0.01)',
            borderColor: selectedFile ? 'var(--primary-color)' : 'var(--border-color)',
            transition: 'all 0.2s'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            accept=".pdf,.png,.jpg,.jpeg,.dwg,.dxf,.txt,.csv,.xlsx,.docx"
          />

          <Upload
            size={32}
            style={{ margin: '0 auto 8px', color: selectedFile ? 'var(--primary-color)' : 'var(--text-dim)' }}
          />

          {selectedFile ? (
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem', wordBreak: 'break-all' }}>
                {selectedFile.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {formatBytes(selectedFile.size)} • {selectedFile.type || 'Document'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', marginTop: 6 }}>
                Click to choose a different file
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                Click to browse or drag file here
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                PDF, PNG, JPG, CAD/DWG, Excel, Word (Up to 50 MB)
              </div>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Document Display Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Ground_Floor_Structural_Plan_Rev3.pdf"
            value={customDocName}
            onChange={(e) => setCustomDocName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Document Classification Category</label>
          <select className="form-select" value={docCategory} onChange={(e) => setDocCategory(e.target.value)}>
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
          className="btn btn-primary"
          style={{
            width: '100%',
            padding: '12px',
            marginTop: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}
          disabled={uploading}
        >
          <Upload size={16} />
          <span>{uploading ? 'Archiving & Storing File...' : 'Upload & Archive Document'}</span>
        </button>
      </form>

      {/* Quick Storage Stats Widget */}
      <div
        style={{
          marginTop: 24,
          padding: 14,
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          <HardDrive size={16} color="var(--primary-color)" /> Vault Capacity &amp; Stats
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
          <span>Total Documents:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{documentsCount} files</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
          <span>Storage Node:</span>
          <span style={{ color: '#10b981', fontWeight: 600 }}>Active (Persistent Disk)</span>
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload;
