import { createContext, type ReactNode, useContext } from 'react';

import { useConnection } from '@/hooks/useConnection';
import { type Connection } from '@/types/state';

const ConnectionContext = createContext<Connection | null>(null);

/** The same answer for Home and for the Pi that wakes up on the lock screen. */
export function useSharedConnection(): Connection {
  const connection = useContext(ConnectionContext);
  if (!connection) throw new Error('useSharedConnection needs a ConnectionProvider');
  return connection;
}

export function ConnectionProvider({ children }: { children: ReactNode }) {
  return <ConnectionContext value={useConnection()}>{children}</ConnectionContext>;
}
