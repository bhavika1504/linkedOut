import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-panel" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
          <div className="flex-row">
            <AlertTriangle size={20} color={variant === 'danger' ? 'var(--rose)' : 'var(--amber)'} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{title}</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            <X size={15} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: '1.25rem' }}>{message}</p>

        <div className="flex-row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
