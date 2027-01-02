import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { type View } from 'react-native';
import { useAnimatedRef, useSharedValue } from 'react-native-reanimated';

import { type Landing } from '@/types/lock';

const LandingContext = createContext<Landing | null>(null);

/** Where Suudo from the lock screen lands on Home. */
export function useLanding(): Landing {
  const landing = useContext(LandingContext);
  if (!landing) throw new Error('useLanding needs a LandingProvider');
  return landing;
}

export function LandingProvider({ children }: { children: ReactNode }) {
  const spot = useAnimatedRef<View>();
  const inSight = useSharedValue(false);
  const taken = useSharedValue(false);
  const landing = useMemo(() => ({ spot, inSight, taken }), [spot, inSight, taken]);
  return <LandingContext value={landing}>{children}</LandingContext>;
}
