import type { ReactNode } from 'react';

const REACT_LAZY = Symbol.for('react.lazy');

type Thenable = PromiseLike<ReactNode> & { status?: string; value?: ReactNode };

const isThenable = (value: unknown): value is Thenable =>
  typeof (value as Thenable | null | undefined)?.then === 'function';

function readThenable(thenable: Thenable) {
  if (thenable.status === undefined) {
    thenable.status = 'pending';
    thenable.then(
      (value) => {
        thenable.status = 'fulfilled';
        thenable.value = value;
      },
      () => {
        thenable.status = 'rejected';
      },
    );
  } else if (thenable.status !== 'fulfilled' && thenable.status !== 'rejected') {
    // A chunk from a server component parses its value when `then` runs.
    thenable.then(
      () => {},
      () => {},
    );
  }
}

/**
 * React sends large parts of a server component's children as lazy nodes or
 * promises, and has no public API that reads them in React 18 and 19. This uses
 * the same `_init(_payload)` call as the reconciler. A node that is not ready
 * goes into `pending`. A failed or unknown node gives `undefined`: React reports
 * the error when it renders the node.
 */
export function readNode(node: ReactNode, pending: PromiseLike<unknown>[]): ReactNode {
  if (typeof node !== 'object' || node === null) return node;

  const { $$typeof, _init, _payload } = node as unknown as Record<string, unknown>;
  if ($$typeof === REACT_LAZY) {
    if (typeof _init !== 'function') return undefined;
    try {
      return _init(_payload);
    } catch (reason) {
      if (isThenable(reason)) pending.push(reason);
      return undefined;
    }
  }

  if (isThenable(node)) {
    readThenable(node);
    if (node.status === 'fulfilled') return node.value;
    if (node.status !== 'rejected') pending.push(node);
    return undefined;
  }

  return node;
}
