import { useCallback, useEffect, useState } from 'react';

/** Counts down a wait in milliseconds. It asks `left` each time, so it's right after the phone slept. */
export function useCountdown(): [number, (left: () => number) => void] {
  const [readLeft, setReadLeft] = useState<(() => number) | null>(null);
  const [left, setLeft] = useState(0);

  const start = useCallback((read: () => number) => {
    setLeft(read());
    setReadLeft(() => read);
  }, []);

  useEffect(() => {
    if (!readLeft) return;
    const timer = setInterval(() => {
      const now = readLeft();
      setLeft(now);
      if (now <= 0) setReadLeft(null);
    }, 500);
    return () => clearInterval(timer);
  }, [readLeft]);

  return [left, start];
}
