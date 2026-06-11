import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { createRef, forwardRef } from 'react';
import { useComposedRefs } from './use-composed-refs';

const Probe = forwardRef<HTMLDivElement, { onNode?: (node: HTMLDivElement) => void }>(
  function Probe({ onNode }, forwarded) {
    const composed = useComposedRefs(forwarded, onNode);
    return <div ref={composed} data-testid="probe" />;
  },
);

describe('useComposedRefs', () => {
  it('fills both object and callback refs with the same node', () => {
    const objectRef = createRef<HTMLDivElement>();
    let callbackNode: HTMLDivElement | null = null;
    render(<Probe ref={objectRef} onNode={(node) => (callbackNode = node)} />);
    expect(objectRef.current).toBeInstanceOf(HTMLDivElement);
    expect(callbackNode).toBe(objectRef.current);
  });

  it('tolerates null and undefined refs', () => {
    expect(() => render(<Probe />)).not.toThrow();
  });
});
