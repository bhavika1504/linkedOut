import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

  return (
    <div className={`toast ${toast.type || 'info'}`} role="status">
      <Icon size={18} />
      <span style={{ flex: 1 }}>{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
          onClick={() => {
            toast.onAction();
            onClose();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
