import React, { useEffect, useState, useRef } from 'react';

const EXIT_MS = 180;

const Modal = ({ isOpen = true, onClose, children, maxWidth = 800, zIndex = 9999 }) => {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setClosing(false);
      setRendered(true);
    } else if (rendered) {
      setClosing(true);
      timerRef.current = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, EXIT_MS);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!rendered) return null;

  return (
    <div
      className={`modal-overlay ${closing ? 'is-closing' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'var(--modal-overlay, rgba(2, 6, 23, 0.72))',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        style={{
          background: 'linear-gradient(145deg, var(--glass-surface-elevated), var(--glass-bg-bottom))',
          backdropFilter: 'blur(24px) saturate(165%)',
          WebkitBackdropFilter: 'blur(24px) saturate(165%)',
          border: '1px solid var(--glass-border)',
          borderRadius: 16,
          maxWidth,
          width: '100%',
          maxHeight: '90dvh',
          overflowY: 'auto',
          position: 'relative',
          boxShadow: 'var(--shadow-lg), inset 0 1px 0 var(--glass-highlight)'
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default Modal;
