import { createContext, useContext, useMemo, type ReactNode } from 'react';

interface MatixConfig {
  /**
   * Force animations off regardless of OS preference.
   * Default: undefined (defers to prefers-reduced-motion CSS media query).
   */
  animate?: boolean;
}

const MatixContext = createContext<MatixConfig>({});

export function MatixProvider({
  children,
  animate,
}: { children: ReactNode } & MatixConfig) {
  const config = useMemo(() => ({ animate }), [animate]);
  return (
    <MatixContext.Provider value={config}>
      {children}
    </MatixContext.Provider>
  );
}

export const useMatixConfig = () => useContext(MatixContext);
