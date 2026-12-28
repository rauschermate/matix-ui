'use client';

import {
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { Button } from '../button/button';
import { rootMarker, styles } from './confirmation.styles';
import { cx } from '../_utils/cx';
import { surfaceStyles } from '../_utils/surface.styles';

type ConfirmationState = 'approval-requested' | 'approved' | 'denied';

interface ConfirmationRootProps extends Omit<
  HTMLAttributes<HTMLFieldSetElement>,
  'className' | 'style'
> {
  /** `approval-requested` asks; `approved` and `denied` show the decision. */
  state: ConfirmationState;
  ref?: Ref<HTMLFieldSetElement>;
  sx?: StyleXStyles;
}

interface ConfirmationTitleProps extends Omit<
  HTMLAttributes<HTMLLegendElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
}

interface ConfirmationPartProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'className' | 'style'
> {
  sx?: StyleXStyles;
}

interface ConfirmationResultProps extends ConfirmationPartProps {
  /** Replaces the icon before the text. Size it to `1em`. */
  icon?: ReactNode;
}

type ConfirmationActionProps = ComponentProps<typeof Button>;

// The parts that hide once the user decides. Focus inside them must move.
const HIDES = '[data-confirmation="request"], [data-confirmation="actions"]';

function ConfirmationRoot({ state, ref, sx: overrideSx, ...props }: ConfirmationRootProps) {
  const root = useRef<HTMLFieldSetElement | null>(null);

  // A click on Approve hides the button that has focus. The browser would drop
  // focus to the page, so the group takes it and the user keeps their place.
  useLayoutEffect(() => {
    const node = root.current;
    if (state === 'approval-requested' || !node) return;
    const active = node.ownerDocument.activeElement;
    if (active && node.contains(active) && active.closest(HIDES)) node.focus();
  }, [state]);

  return (
    <fieldset
      tabIndex={-1}
      data-state={state}
      {...props}
      ref={(node) => {
        root.current = node;
        if (typeof ref === 'function') return ref(node);
        if (ref) ref.current = node;
      }}
      data-surface=""
      {...cx(
        props,
        rootMarker,
        surfaceStyles.controls,
        surfaceStyles.panels,
        styles.root,
        overrideSx,
      )}
    />
  );
}

function ConfirmationTitle({ sx: overrideSx, ...props }: ConfirmationTitleProps) {
  return <legend {...props} {...cx(props, styles.title, overrideSx)} />;
}

function ConfirmationRequest({ sx: overrideSx, ...props }: ConfirmationPartProps) {
  return (
    <div role="status" {...stylex.props(styles.status)}>
      <div data-confirmation="request" {...props} {...cx(props, styles.request, overrideSx)} />
    </div>
  );
}

const CHECK = 'M20 6 9 17l-5-5';
const BLOCKED = 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0zM5.64 5.64l12.72 12.72';

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

function Result({
  kind,
  icon,
  sx: overrideSx,
  children,
  ...props
}: ConfirmationResultProps & { kind: 'accepted' | 'rejected' }) {
  const { animate } = useMatixConfig();
  const accepted = kind === 'accepted';
  return (
    <div role="status" {...stylex.props(styles.status)}>
      <div
        data-confirmation={kind}
        {...props}
        {...cx(
          props,
          styles.result,
          styles[kind],
          animate !== false && styles.animated,
          overrideSx,
        )}
      >
        <span
          aria-hidden="true"
          {...stylex.props(styles.icon, accepted ? styles.iconAccepted : styles.iconRejected)}
        >
          {icon ?? <Icon d={accepted ? CHECK : BLOCKED} />}
        </span>
        <span>{children}</span>
      </div>
    </div>
  );
}

function ConfirmationAccepted(props: ConfirmationResultProps) {
  return <Result kind="accepted" {...props} />;
}

function ConfirmationRejected(props: ConfirmationResultProps) {
  return <Result kind="rejected" {...props} />;
}

function ConfirmationActions({ sx: overrideSx, ...props }: ConfirmationPartProps) {
  return <div data-confirmation="actions" {...props} {...cx(props, styles.actions, overrideSx)} />;
}

// Outline by default: the approve action opts in to `solid`, so a second
// action never competes with it.
function ConfirmationAction({
  size = 'sm',
  variant = 'outline',
  ...props
}: ConfirmationActionProps) {
  return <Button size={size} variant={variant} {...props} />;
}

export const Confirmation = {
  Root: ConfirmationRoot,
  Title: ConfirmationTitle,
  Request: ConfirmationRequest,
  Accepted: ConfirmationAccepted,
  Rejected: ConfirmationRejected,
  Actions: ConfirmationActions,
  Action: ConfirmationAction,
};

export type { ConfirmationState };
