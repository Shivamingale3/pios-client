import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

import { useLock } from '@/state/LockProvider';

/** Makes Android's back gesture do the same as the back button on this screen. */
export function useBackButton(goBack: () => void): void {
  const { locked } = useLock();
  const latest = useRef(goBack);
  useEffect(() => {
    latest.current = goBack;
  }, [goBack]);
  useFocusEffect(
    useCallback(() => {
      if (locked) return; // the lock on top has its own back button
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        latest.current();
        return true;
      });
      return () => listener.remove();
    }, [locked]),
  );
}
