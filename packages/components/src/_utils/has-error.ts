import type { ReactNode } from 'react';

/** `error=""` and `error={condition && '…'}` mean "no error", not an error without a message. */
export const hasError = (error: ReactNode): boolean =>
  error != null && error !== '' && error !== false;
