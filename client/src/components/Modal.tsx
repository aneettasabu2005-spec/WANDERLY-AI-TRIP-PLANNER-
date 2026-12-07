import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/format';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] grid place-items-center overflow-y-auto bg-navy-950/55 p-4 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={title || 'Dialog'}>
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close dialog" tabIndex={-1} />
      <div className={cn('relative my-auto w-full max-w-lg overflow-hidden rounded-[28px] border border-white/60 bg-white shadow-lift animate-fade-up', className)}>
        <div className="flex items-start justify-between gap-4 border-b border-navy-100 px-5 py-5 sm:px-6">
          <div>
            {title && <h2 className="text-xl font-bold tracking-tight text-navy-950">{title}</h2>}
            {subtitle && <p className="mt-1 text-xs leading-relaxed text-navy-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-500 transition hover:bg-navy-100 hover:text-navy-900"
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  danger = true,
  busy = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} className="max-w-md">
      <div className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-navy-500">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="btn-secondary !py-2.5">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white transition disabled:opacity-60',
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-navy-950 hover:bg-navy-800',
            )}
          >
            {busy && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
