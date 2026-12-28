'use client';

import { createContext, useContext, useId, useMemo, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
import type { StyleXStyles } from '@stylexjs/stylex';
import { useMatixConfig } from '@matixui/core';
import { overlayArrowProps } from '../_overlay-arrow/overlay-arrow';
import { styles, overlayAnimations } from './preview-card.styles';
import { cx } from '../_utils/cx';
import { surfaceMarker, surfaceStyles } from '../_utils/surface.styles';

// ── Types ──────────────────────────────────────────────────────────

interface PreviewCardRootProps extends PreviewCardPrimitive.Root.Props {}

interface PreviewCardTriggerProps extends Omit<PreviewCardPrimitive.Trigger.Props, 'className'> {
  sx?: StyleXStyles;
}

interface PreviewCardPositionerProps extends Omit<
  PreviewCardPrimitive.Positioner.Props,
  'className'
> {
  sx?: StyleXStyles;
}

interface PreviewCardPopupProps extends Omit<PreviewCardPrimitive.Popup.Props, 'className'> {
  /** Show arrow pointer. Default: false */
  arrow?: boolean;
  sx?: StyleXStyles;
}

interface Bridge {
  handle: PreviewCardPrimitive.Handle<unknown>;
  id: string;
  trigger: HTMLElement | null;
}

// ── Focus ───────────────────────────────────────────────────────────

const TABBABLE =
  'a[href],button:not(:disabled),input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled),[tabindex]';

function tabbables(root: ParentNode, skip?: Element | null) {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest('[hidden],[inert],[data-base-ui-focus-guard]') &&
      !skip?.contains(el),
  );
}

const popupOf = (bridge: Bridge) =>
  document.querySelector<HTMLElement>(`[data-preview-card="${bridge.id}"]`);

// ── Sub-components ──────────────────────────────────────────────────

const BridgeContext = createContext<Bridge | null>(null);

// The card portals to the end of <body>, out of the tab order, and Base UI
// gives a preview card no focus guards. The bridge moves Tab from the trigger
// into the card and from the card on to the element after the trigger.
// The handle also lets a tap open the card: Base UI opens it on hover and on
// keyboard focus only, and a touch screen gives neither.
function PreviewCardRoot({ handle, ...props }: PreviewCardRootProps) {
  const id = useId();
  const own = useMemo(() => handle ?? PreviewCardPrimitive.createHandle(), [handle]);
  const bridge = useRef<Bridge>({ handle: own, id, trigger: null });
  bridge.current.handle = own;
  return (
    <BridgeContext.Provider value={bridge.current}>
      <PreviewCardPrimitive.Root {...props} handle={own} />
    </BridgeContext.Provider>
  );
}

// A trigger with `href` keeps the link behavior: a tap follows the link.
// Without `href`, a tap opens and closes the card, and a click or Enter opens it.
function PreviewCardTrigger({
  sx: overrideSx,
  render,
  onPointerDown,
  onPointerEnter,
  onFocus,
  onClick,
  onKeyDown,
  ...props
}: PreviewCardTriggerProps) {
  const bridge = useContext(BridgeContext);
  const pointer = useRef('');
  return (
    <PreviewCardPrimitive.Trigger
      render={render}
      {...props}
      onPointerEnter={(event) => {
        if (bridge) bridge.trigger = event.currentTarget;
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        if (bridge) bridge.trigger = event.currentTarget;
        onFocus?.(event);
      }}
      onPointerDown={(event) => {
        pointer.current = event.pointerType;
        onPointerDown?.(event);
      }}
      onClick={(event) => {
        onClick?.(event);
        const touch = pointer.current === 'touch' || pointer.current === 'pen';
        pointer.current = '';
        if (event.defaultPrevented || !bridge || props.href != null) return;
        if (!bridge.handle.isOpen) bridge.handle.open(event.currentTarget.id);
        else if (touch) bridge.handle.close();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== 'Tab' || event.shiftKey || !bridge?.handle.isOpen) return;
        const popup = popupOf(bridge);
        const first = popup && tabbables(popup)[0];
        if (!first) return;
        event.preventDefault();
        first.focus();
      }}
      {...cx(props, !render && styles.trigger, overrideSx)}
    />
  );
}

function PreviewCardPortal(props: PreviewCardPrimitive.Portal.Props) {
  return <PreviewCardPrimitive.Portal {...props} />;
}

function PreviewCardPositioner({
  sx: overrideSx,
  sideOffset = 8,
  ...props
}: PreviewCardPositionerProps) {
  return (
    <PreviewCardPrimitive.Positioner
      sideOffset={sideOffset}
      {...props}
      {...cx(props, styles.positioner, overrideSx)}
    />
  );
}

function leaveCard(event: KeyboardEvent<HTMLDivElement>, bridge: Bridge) {
  const { trigger } = bridge;
  if (event.key !== 'Tab' || !trigger) return;
  const inside = tabbables(event.currentTarget);
  const edge = event.shiftKey ? inside[0] : inside.at(-1);
  if (inside.length > 0 && document.activeElement !== edge) return;
  const next = event.shiftKey
    ? trigger
    : tabbables(document, event.currentTarget).find(
        (el) =>
          !trigger.contains(el) &&
          trigger.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
  if (!next) return;
  event.preventDefault();
  next.focus();
}

function PreviewCardPopup({
  sx: overrideSx,
  arrow = false,
  children,
  onKeyDown,
  onBlur,
  ...props
}: PreviewCardPopupProps) {
  const { animate } = useMatixConfig();
  const shouldAnimate = animate !== false;
  const bridge = useContext(BridgeContext);

  return (
    <PreviewCardPrimitive.Popup
      data-preview-card={bridge?.id}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (bridge && !event.defaultPrevented) leaveCard(event, bridge);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget as Node | null;
        if (!bridge || !next || event.currentTarget.contains(next)) return;
        if (!bridge.trigger?.contains(next)) bridge.handle.close();
      }}
      data-surface=""
      {...cx(
        props,
        surfaceMarker,
        surfaceStyles.controls,
        surfaceStyles.panels,
        styles.popup,
        shouldAnimate && overlayAnimations.popup,
        overrideSx,
      )}
    >
      {arrow && <PreviewCardPrimitive.Arrow {...overlayArrowProps(styles.arrowTip)} />}
      {children}
    </PreviewCardPrimitive.Popup>
  );
}

// ── Compound export ─────────────────────────────────────────────────

export const PreviewCard = {
  Root: PreviewCardRoot,
  Trigger: PreviewCardTrigger,
  Portal: PreviewCardPortal,
  Positioner: PreviewCardPositioner,
  Popup: PreviewCardPopup,
};

export type {
  PreviewCardRootProps,
  PreviewCardTriggerProps,
  PreviewCardPositionerProps,
  PreviewCardPopupProps,
};
