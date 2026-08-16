'use client';

import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

// ─── Confirmation Dialog ──────────────────────────────────────

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: string;
  confirmLabel?: string;
  confirmText?: string; // alias for confirmLabel
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  loading?: boolean;
}

const variantIcons: Record<string, React.ReactNode> = {
  danger: (
    <div className="w-10 h-10 rounded-full bg-status-danger-light flex items-center justify-center">
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-status-danger">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
      </svg>
    </div>
  ),
  warning: (
    <div className="w-10 h-10 rounded-full bg-status-warning-light flex items-center justify-center">
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-status-warning">
        <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
      </svg>
    </div>
  ),
  primary: (
    <div className="w-10 h-10 rounded-full bg-brand-primary-light flex items-center justify-center">
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-brand-primary">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
    </div>
  ),
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      showCloseButton={false}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading || loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={handleConfirm}
            loading={isLoading || loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        {variantIcons[variant]}
        <div className="flex-1">
          <h3 className="font-heading font-semibold text-text-primary text-base mb-1">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
