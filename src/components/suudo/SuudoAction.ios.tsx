import { useCallback, useState } from 'react';

import { SuudoStill } from './SuudoStill';
import { SuudoVideo } from './SuudoVideo';
import { useTooLate } from '@/hooks/useTooLate';
import { type SuudoActionProps } from '@/types/suudo';

/** Suudo doing something. When its video doesn't come, one picture of it takes its place. */
export function SuudoAction({ onStart, ...action }: SuudoActionProps) {
  const [started, setStarted] = useState(false);
  const late = useTooLate(!started);
  const start = useCallback(() => {
    setStarted(true);
    onStart();
  }, [onStart]);
  return late ? <SuudoStill {...action} onStart={onStart} /> : <SuudoVideo {...action} onStart={start} />;
}
