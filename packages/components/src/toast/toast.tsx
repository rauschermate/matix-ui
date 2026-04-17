'use client';

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { styles } from './toast.styles';

// ── Types ──────────────────────────────────────────────────────────

export type ToastVariant = 'default' | 'info' | 'success' | 'warning' | 'error';
export type ToastPosition = 'bottom-right' | 'top-right' | 'top-center' | 'bottom-center';

export interface ToastItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, 'id'>) => string;
  dismiss: (id: string) => void;
}

// ── Context (Toast is an overlay component — context allowed) ──────

const ToastContext = createContext<ToastContextValue | null>(null);

// ── useToast hook ──────────────────────────────────────────────────

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

// ── Icons ──────────────────────────────────────────────────────────

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function VariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'success') {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--color-success, #22c55e)' }} />
        <path d="M5.5 9l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-success, #22c55e)' }} />
      </svg>
    );
  }
  if (variant === 'error') {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--color-destructive, #ef4444)' }} />
        <path d="M9 5v5M9 12v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ color: 'var(--color-destructive, #ef4444)' }} />
      </svg>
    );
  }
  if (variant === 'warning') {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M9 2L1.5 15.5h15L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" style={{ color: 'var(--color-warning, #f59e0b)' }} />
        <path d="M9 7v4M9 13v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ color: 'var(--color-warning, #f59e0b)' }} />
      </svg>
    );
  }
  if (variant === 'info') {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--color-info, #3b82f6)' }} />
        <path d="M9 8v5M9 5v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ color: 'var(--color-info, #3b82f6)' }} />
      </svg>
    );
  }
  return null;
}

// ── Individual Toast ───────────────────────────────────────────────

interface ToastProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
  shouldAnimate: boolean;
}

function Toast({ item, onDismiss, shouldAnimate }: ToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const duration = item.duration ?? 5000;

  useEffect(() => {
    if (duration === Infinity) return;
    timerRef.current = setTimeout(() => onDismiss(item.id), duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [item.id, duration, onDismiss]);

  const variantStyleMap: Record<ToastVariant, StyleXStyles | false> = {
    default: false,
    info: styles.toastInfo,
    success: styles.toastSuccess,
    warning: styles.toastWarning,
    error: styles.toastError,
  };

  const variant = item.variant ?? 'default';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      {...stylex.props(
        styles.toast,
        variantStyleMap[variant],
        shouldAnimate && styles.toastEnter,
      )}
    >
      {variant !== 'default' && (
        <span {...stylex.props(styles.iconWrapper)}>
          <VariantIcon variant={variant} />
        </span>
      )}
      <div {...stylex.props(styles.content)}>
        <div {...stylex.props(styles.title)}>{item.title}</div>
        {item.description != null && (
          <div {...stylex.props(styles.description)}>{item.description}</div>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
        {...stylex.props(styles.closeButton)}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

// ── ToastProvider ──────────────────────────────────────────────────

interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
  maxToasts?: number;
}

let counter = 0;
function generateId() {
  return `toast-${++counter}`;
}

const positionStyleMap = {
  'bottom-right': false,
  'top-right': styles.viewportTop,
  'top-center': styles.viewportTopCenter,
  'bottom-center': styles.viewportBottomCenter,
} as const;

export function ToastProvider({
  children,
  position = 'bottom-right',
  maxToasts = 5,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;

  const toast = useCallback(
    (item: Omit<ToastItem, 'id'>): string => {
      const id = generateId();
      setToasts((prev) => {
        const next = [...prev, { ...item, id }];
        return next.slice(-maxToasts);
      });
      return id;
    },
    [maxToasts]
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-label="Notifications"
        {...stylex.props(
          styles.viewport,
          positionStyleMap[position],
        )}
      >
        {toasts.map((item) => (
          <Toast
            key={item.id}
            item={item}
            onDismiss={dismiss}
            shouldAnimate={shouldAnimate}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
