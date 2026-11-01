'use client';

import {
  useState,
  useCallback,
  useEffect,
  useRef,
  createContext,
  useContext,
  type FocusEvent,
  type ReactNode,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { IconButton } from '../icon-button';
import {
  XIcon,
  CircleCheckIcon,
  CircleAlertIcon,
  TriangleAlertIcon,
  InfoIcon,
} from '../_icons/icons';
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

// ── Variant icon ───────────────────────────────────────────────────

function VariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'success') return <CircleCheckIcon size={18} />;
  if (variant === 'error') return <CircleAlertIcon size={18} />;
  if (variant === 'warning') return <TriangleAlertIcon size={18} />;
  if (variant === 'info') return <InfoIcon size={18} />;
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
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);

  const pause = useCallback(() => {
    if (timerRef.current == null) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingRef.current -= Date.now() - startedAtRef.current;
  }, []);

  const resume = useCallback(() => {
    if (duration === Infinity || timerRef.current != null) return;
    if (hoveredRef.current || focusedRef.current) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => onDismiss(item.id), Math.max(remainingRef.current, 0));
  }, [item.id, duration, onDismiss]);

  useEffect(() => {
    resume();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [resume]);

  const handlePointerEnter = () => {
    hoveredRef.current = true;
    pause();
  };
  const handlePointerLeave = () => {
    hoveredRef.current = false;
    resume();
  };
  const handleFocus = () => {
    focusedRef.current = true;
    pause();
  };
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    focusedRef.current = false;
    resume();
  };

  const variantStyleMap: Record<ToastVariant, StyleXStyles | false> = {
    default: false,
    info: styles.toastInfo,
    success: styles.toastSuccess,
    warning: styles.toastWarning,
    error: styles.toastError,
  };

  const variantIconStyleMap: Record<ToastVariant, StyleXStyles | false> = {
    default: false,
    info: styles.iconInfo,
    success: styles.iconSuccess,
    warning: styles.iconWarning,
    error: styles.iconError,
  };

  const variant = item.variant ?? 'default';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...stylex.props(styles.toast, variantStyleMap[variant], shouldAnimate && styles.toastEnter)}
    >
      {variant !== 'default' && (
        <span {...stylex.props(styles.iconWrapper, variantIconStyleMap[variant])}>
          <VariantIcon variant={variant} />
        </span>
      )}
      <div {...stylex.props(styles.content)}>
        <div {...stylex.props(styles.title)}>{item.title}</div>
        {item.description != null && (
          <div {...stylex.props(styles.description)}>{item.description}</div>
        )}
      </div>
      <IconButton
        variant="ghost"
        size="xs"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
      >
        <XIcon size={14} />
      </IconButton>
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
    [maxToasts],
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        aria-label="Notifications"
        {...stylex.props(styles.viewport, positionStyleMap[position])}
      >
        {toasts.map((item) => (
          <Toast key={item.id} item={item} onDismiss={dismiss} shouldAnimate={shouldAnimate} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
