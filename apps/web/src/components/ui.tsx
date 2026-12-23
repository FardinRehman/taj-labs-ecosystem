import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`glass rounded-3xl p-4 sm:p-5 ${className}`}>{children}</div>;
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[1.35rem] leading-tight font-bold tracking-tight text-balance text-taj-ink sm:text-2xl">{title}</h1>
        <p className="mt-0.5 text-sm text-taj-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'soft' | 'ghost' | 'danger';
}

export function Btn({ variant = 'soft', className = '', ...props }: BtnProps) {
  const styles = {
    primary:
      'taj-gradient text-white shadow-[0_10px_24px_rgba(11, 94, 215,0.35)] hover:brightness-105',
    soft: 'bg-white/75 text-taj-ink border border-white shadow-sm hover:bg-white',
    ghost: 'text-taj-muted hover:text-taj-ink hover:bg-white/60',
    danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100',
  }[variant];
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    />
  );
}

export function Badge({ children, tone = 'lavender' }: { children: ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    lavender: 'bg-taj-lavender text-taj-violet',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    grey: 'bg-taj-surface-2 text-taj-muted',
    blue: 'bg-blue-50 text-taj-blue',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${tones[tone] ?? tones.lavender}`}
    >
      {children}
    </span>
  );
}

export const statusTone = (status: string): string =>
  ({
    published: 'green',
    Published: 'green',
    Resolved: 'green',
    Approved: 'green',
    draft: 'amber',
    Draft: 'amber',
    New: 'blue',
    'Under Review': 'amber',
    'Under Consideration': 'amber',
    'In Progress': 'lavender',
    archived: 'grey',
    Archived: 'grey',
    Rejected: 'red',
  })[status] ?? 'lavender';

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-taj-muted">{hint}</span>}
    </label>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-soft flex flex-col items-center rounded-3xl px-6 py-12 text-center">
      <img
        src="/images/logo.png"
        alt="TAJ LABS logo"
        className="taj-logo-img mb-4 h-14 w-14 object-contain"
        loading="lazy"
      />
      <h3 className="font-semibold text-taj-ink">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-taj-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  wide = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#202132]/25 p-4 backdrop-blur-sm sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`glass my-auto w-full rounded-3xl p-5 sm:p-6 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="min-w-0 text-lg font-bold text-balance text-taj-ink">{title}</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-taj-muted transition hover:bg-white hover:text-taj-ink"
              >
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Delete',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-sm text-taj-muted">{body}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Btn>
      </div>
    </Modal>
  );
}
