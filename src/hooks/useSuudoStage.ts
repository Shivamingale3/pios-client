import { useCallback, useEffect, useState } from 'react';

import { afterEnd, afterWish, firstAct, longestEnd, type Playing, startsAgain } from '@/services/suudoStage';
import { type StageLayer, type SuudoProps } from '@/types/suudo';

/** As long as one action fades into the next. */
export const FADE_MS = 180;

interface Stage {
  /** The newest one is last. The one before it stays until the newest has a picture. */
  layers: StageLayer[];
  started: boolean;
}

function play(stage: Stage, playing: Playing): Stage {
  const current = stage.layers.at(-1);
  if (!current) return stage;
  if (!startsAgain(current, playing)) return { ...stage, layers: [...stage.layers.slice(0, -1), { ...current, ...playing }] };
  // One that never got a picture has nothing to fade
  const seen = stage.started ? [current] : stage.layers.slice(0, -1);
  return { layers: [...seen, { id: current.id + 1, ...playing }], started: false };
}

/** Which of Suudo's actions play now. It lets an action end before the next one, when it can end. */
export function useSuudoStage({ act, notes = 1, wakes = false }: Omit<SuudoProps, 'box'>) {
  const [stage, setStage] = useState<Stage>(() => ({ layers: [{ id: 0, ...firstAct(act, notes, wakes) }], started: false }));
  const current = stage.layers.at(-1);
  const wish = current && afterWish(current, act, notes);
  if (wish) setStage(play(stage, wish));

  const onStart = useCallback((id: number) => setStage((last) => (last.layers.at(-1)?.id === id ? { ...last, started: true } : last)), []);
  const onEnd = useCallback(
    (id: number) => setStage((last) => {
      const ended = last.layers.at(-1);
      return ended?.id === id ? play(last, afterEnd(ended.act, act, notes)) : last;
    }),
    [act, notes],
  );

  const { started, layers } = stage;
  useEffect(() => {
    if (!started || layers.length < 2) return;
    const timer = setTimeout(() => setStage((last) => (last.started ? { ...last, layers: last.layers.slice(-1) } : last)), FADE_MS);
    return () => clearTimeout(timer);
  }, [started, layers.length]);

  // A video that doesn't open or stops must not hold up the next action
  const ending = current && (current.act === 'waking' || current.act === 'rising' || (current.act !== act && current.done > 0)) ? current : null;
  const endingId = ending?.id;
  const endsIn = ending ? longestEnd(ending.act) : 0;
  useEffect(() => {
    if (endingId === undefined) return;
    const timer = setTimeout(() => onEnd(endingId), endsIn);
    return () => clearTimeout(timer);
  }, [endingId, endsIn, onEnd]);

  return { layers, started, onStart, onEnd };
}
