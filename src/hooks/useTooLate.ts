import { useEffect, useState } from 'react';

import { isHidden } from '@/services/appState';

const LOOK_MS = 250;
const LOOKS = 8;

/** True once something that is waited for took two seconds. Only time in which the app is open counts:
 * videos don't start in the background. */
export function useTooLate(waiting: boolean): boolean {
  const [looks, setLooks] = useState(0);
  const late = looks >= LOOKS;
  const counts = waiting && !late;
  useEffect(() => {
    if (!counts) return;
    const timer = setInterval(() => {
      if (!isHidden()) setLooks((last) => last + 1);
    }, LOOK_MS);
    return () => clearInterval(timer);
  }, [counts]);
  return late;
}
