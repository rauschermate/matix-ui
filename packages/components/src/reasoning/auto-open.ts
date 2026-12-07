import { useEffect, useReducer, useRef } from 'react';

/** The pause between the end of a stream and the close, so the reader sees the final title. */
export const CLOSE_DELAY = 1000;

export interface AutoOpenState {
  open: boolean;
  /** The reader toggled the panel. From then on, the stream does not move it. */
  manual: boolean;
}

export type AutoOpenAction =
  | { type: 'stream'; streaming: boolean }
  | { type: 'toggle'; open: boolean };

export function autoOpenReducer(state: AutoOpenState, action: AutoOpenAction): AutoOpenState {
  if (action.type === 'toggle') return { open: action.open, manual: true };
  if (state.manual || state.open === action.streaming) return state;
  return { ...state, open: action.streaming };
}

/**
 * Opens the panel when a stream starts and closes it `CLOSE_DELAY` after the
 * stream ends, until the reader toggles it.
 */
export function useAutoOpen(streaming: boolean, defaultOpen: boolean = streaming) {
  const [state, dispatch] = useReducer(autoOpenReducer, { open: defaultOpen, manual: false });
  // Acts only on a change, so the mount and a Strict Mode re-run do nothing.
  const previous = useRef(streaming);

  useEffect(() => {
    if (previous.current === streaming) return;
    previous.current = streaming;
    if (streaming) {
      dispatch({ type: 'stream', streaming: true });
      return;
    }
    const timer = setTimeout(() => dispatch({ type: 'stream', streaming: false }), CLOSE_DELAY);
    return () => clearTimeout(timer);
  }, [streaming]);

  const toggle = (open: boolean) => dispatch({ type: 'toggle', open });
  return [state.open, toggle] as const;
}
