import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { readNode } from './read-node';

const payload = {};
const lazy = (init: unknown) =>
  ({
    $$typeof: Symbol.for('react.lazy'),
    _payload: payload,
    _init: init,
  }) as unknown as ReactNode;

function read(node: unknown) {
  const pending: PromiseLike<unknown>[] = [];
  return { value: readNode(node as ReactNode, pending), pending };
}

describe('readNode', () => {
  it('returns other nodes as they are', () => {
    const element = <p />;
    for (const node of ['text', 0, null, undefined, true, element]) {
      expect(read(node)).toEqual({ value: node, pending: [] });
    }
  });

  it('reads a ready lazy node with its payload', () => {
    const init = vi.fn(() => 'ready');
    expect(read(lazy(init))).toEqual({ value: 'ready', pending: [] });
    expect(init).toHaveBeenCalledWith(payload);
  });

  it('collects the thenable of a pending lazy node', () => {
    const chunk = new Promise(() => {});
    const { value, pending } = read(
      lazy(() => {
        throw chunk;
      }),
    );
    expect(value).toBeUndefined();
    expect(pending[0]).toBe(chunk);
  });

  it.each([
    [
      'a failed chunk',
      () => {
        throw new Error('failed');
      },
    ],
    [
      'a chunk that throws null',
      () => {
        throw null;
      },
    ],
    ['no _init', undefined],
    ['an _init that is not a function', {}],
  ])('ignores %s', (_, init) => {
    expect(read(lazy(init))).toEqual({ value: undefined, pending: [] });
  });

  it('reads a promise after it resolves', async () => {
    const promise = Promise.resolve('ready');
    expect(read(promise).pending[0]).toBe(promise);
    await promise;
    expect(read(promise)).toEqual({ value: 'ready', pending: [] });
  });

  it('ignores a rejected promise', async () => {
    const promise = Promise.reject(new Error('failed'));
    read(promise);
    await promise.catch(() => {});
    expect(read(promise)).toEqual({ value: undefined, pending: [] });
  });

  it('starts a server chunk that is not parsed', () => {
    const chunk = {
      status: 'resolved_model',
      value: undefined as unknown,
      then() {
        chunk.status = 'fulfilled';
        chunk.value = 'ready';
      },
    };
    expect(read(chunk)).toEqual({ value: 'ready', pending: [] });
  });
});
