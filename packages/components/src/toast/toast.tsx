'use client';

import { useMemo, type MouseEvent, type ReactNode } from 'react';
import { Toast as ToastPrimitive } from '@base-ui-components/react/toast';
import * as stylex from '@stylexjs/stylex';
import { useMatixConfig } from '@matix/core';
import { Button } from '../button';
import {
  XIcon,
  CircleCheckIcon,
  CircleAlertIcon,
  TriangleAlertIcon,
  InfoIcon,
  LoaderCircleIcon,
} from '../_icons/icons';
import { styles } from './toast.styles';

// ── Types ──────────────────────────────────────────────────────────

export type ToastVariant = 'default' | 'info' | 'success' | 'warning' | 'error' | 'loading';
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastAction {
  label: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface ToastOptions {
  /** Reuse an id to replace a toast that is still open. */
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  /** Time in ms before the toast closes. `Infinity` or `0` keeps it open. */
  duration?: number;
  /** One button that runs an action, for example "Undo". */
  action?: ToastAction;
  /** `high` announces the toast to screen readers at once. Default: `low` */
  priority?: 'low' | 'high';
  onClose?: () => void;
}

export type ToastMessage = string | Omit<ToastOptions, 'id' | 'variant'>;

export interface ToastPromiseOptions<Value> {
  loading: ToastMessage;
  success: ToastMessage | ((value: Value) => ToastMessage);
  error: ToastMessage | ((error: unknown) => ToastMessage);
}

export interface Toaster {
  /** Opens a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  /** Changes the content of an open toast. It does not restart the close timer. */
  update: (id: string, options: Omit<ToastOptions, 'id' | 'duration'>) => void;
  /** Shows a loading toast, then a success or error toast when the promise settles. */
  promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value>) => Promise<Value>;
}

type ToastManager = ReturnType<typeof ToastPrimitive.createToastManager>;
type Manager = Pick<ToastManager, 'add' | 'close' | 'update' | 'promise'>;

// ── Option mapping ─────────────────────────────────────────────────

function toPrimitive({ variant, duration, action, ...rest }: ToastOptions) {
  return {
    ...rest,
    ...(variant !== undefined && { type: variant }),
    ...(duration !== undefined && { timeout: duration === Infinity ? 0 : duration }),
    ...(action !== undefined && {
      actionProps: { children: action.label, onClick: action.onClick },
    }),
  };
}

function toMessage(message: ToastMessage, variant: ToastVariant) {
  return toPrimitive({
    ...(typeof message === 'string' ? { title: message } : message),
    variant,
  });
}

function toaster(manager: Manager): Toaster {
  return {
    toast: (options) => manager.add(toPrimitive(options)),
    dismiss: (id) => manager.close(id),
    update: (id, options) => manager.update(id, toPrimitive(options)),
    promise: (promise, { loading, success, error }) =>
      manager.promise(promise, {
        loading: toMessage(loading, 'loading'),
        success: (value) =>
          toMessage(typeof success === 'function' ? success(value) : success, 'success'),
        error: (reason) => toMessage(typeof error === 'function' ? error(reason) : error, 'error'),
      }),
  };
}

const managers = new WeakMap<Toaster, ToastManager>();

/**
 * Creates a toaster you can call outside React, for example from a fetch
 * helper. Pass it to `<ToastProvider toaster={…}>`.
 */
export function createToaster(): Toaster {
  const manager = ToastPrimitive.createToastManager();
  const result = toaster(manager);
  managers.set(result, manager);
  return result;
}

// ── useToast ───────────────────────────────────────────────────────

function useManager() {
  try {
    return ToastPrimitive.useToastManager();
  } catch {
    // Base UI names its own hook, which a matix user never calls.
    throw new Error('useToast must be used within a ToastProvider');
  }
}

export function useToast(): Toaster {
  const { add, close, update, promise } = useManager();
  return useMemo(() => toaster({ add, close, update, promise }), [add, close, update, promise]);
}

// ── Toast ──────────────────────────────────────────────────────────

const icons: Record<string, (props: { size: number }) => ReactNode> = {
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
  loading: LoaderCircleIcon,
};

const swipeOut = {
  up: styles.swipeUp,
  down: styles.swipeDown,
  left: styles.swipeLeft,
  right: styles.swipeRight,
};

type Edge = 'top' | 'bottom';
type Side = 'left' | 'center' | 'right';

function ToastList({ edge, side }: { edge: Edge; side: Side }) {
  const { toasts, close } = ToastPrimitive.useToastManager();
  const animate = useMatixConfig().animate !== false;
  const swipeDirection: Array<'up' | 'down' | 'left' | 'right'> =
    side === 'center' ? [edge === 'top' ? 'up' : 'down'] : [edge === 'top' ? 'up' : 'down', side];

  return toasts.map((toast) => {
    const Icon = icons[toast.type ?? ''];
    return (
      <ToastPrimitive.Root
        key={toast.id}
        toast={toast}
        swipeDirection={swipeDirection}
        className={(state) =>
          stylex.props(
            styles.toast,
            edge === 'top' ? styles.fromTop : styles.fromBottom,
            state.expanded && styles.expanded,
            state.swiping && styles.swiping,
            state.limited && styles.hidden,
            state.transitionStatus !== undefined && styles.enterExit,
            state.transitionStatus === 'ending' &&
              state.swipeDirection !== undefined &&
              swipeOut[state.swipeDirection],
            !animate && styles.noMotion,
          ).className ?? ''
        }
      >
        <ToastPrimitive.Content
          className={(state) =>
            stylex.props(styles.content, state.behind && !state.expanded && styles.hidden)
              .className ?? ''
          }
        >
          {Icon && (
            // The title already tells screen readers what happened.
            <span aria-hidden="true" {...stylex.props(styles.icon, styles[toast.type as 'info'])}>
              <Icon size={16} />
            </span>
          )}
          <div {...stylex.props(styles.text)}>
            <ToastPrimitive.Title {...stylex.props(styles.title)} />
            <ToastPrimitive.Description {...stylex.props(styles.description)} />
          </div>
          <ToastPrimitive.Action
            render={<Button size="xs" />}
            // Base UI runs the caller's onClick first, so it can call preventDefault() to keep the toast open.
            onClick={(event) => {
              if (!event.defaultPrevented) close(toast.id);
            }}
          />
          <ToastPrimitive.Close aria-label="Dismiss notification" {...stylex.props(styles.close)}>
            <XIcon size={14} />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    );
  });
}

// ── ToastProvider ──────────────────────────────────────────────────

export interface ToastProviderProps {
  children?: ReactNode;
  /** Default: `bottom-right` */
  position?: ToastPosition;
  /** Number of toasts in the stack. Older toasts close when a new one opens. Default: 3 */
  maxToasts?: number;
  /** Default time in ms before a toast closes. Default: 5000 */
  duration?: number;
  /** A toaster from `createToaster()`, to open toasts from outside React. */
  toaster?: Toaster;
}

export function ToastProvider({
  children,
  position = 'bottom-right',
  maxToasts = 3,
  duration = 5000,
  toaster: external,
}: ToastProviderProps) {
  const [edge, side] = position.split('-') as [Edge, Side];

  return (
    <ToastPrimitive.Provider
      limit={maxToasts}
      timeout={duration === Infinity ? 0 : duration}
      toastManager={external ? managers.get(external) : undefined}
    >
      {children}
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          aria-label="Notifications"
          {...stylex.props(styles.viewport, styles[edge], styles[side])}
        >
          <ToastList edge={edge} side={side} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}
