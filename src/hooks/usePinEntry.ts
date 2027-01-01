import { useCallback, useRef, useState } from 'react';

import { PIN_LENGTH } from '@/services/appLock';

export interface PinEntry {
  entered: number;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  clear: () => void;
}

/** Collects the digits of a PIN. A ref holds them, so taps faster than the screen redraws all count. */
export function usePinEntry(onComplete: (pin: string) => void): PinEntry {
  const digits = useRef('');
  const [entered, setEntered] = useState(0);

  const change = useCallback((pin: string) => {
    digits.current = pin;
    setEntered(pin.length);
  }, []);

  const onDigit = (digit: string) => {
    const pin = digits.current + digit;
    if (pin.length < PIN_LENGTH) return change(pin);
    change('');
    onComplete(pin);
  };
  const onDelete = () => change(digits.current.slice(0, -1));
  const clear = useCallback(() => change(''), [change]);
  return { entered, onDigit, onDelete, clear };
}
