import { useEffect } from 'react';
import { Image } from 'react-native';

import { type SuudoActionProps } from '@/types/suudo';

/** How long a still picture of something that ends is there. */
const SHOWN_MS = 500;

/** Android shows one picture of each action until it gets its own video player (decision 88). */
export function SuudoAction({ clip, scale, done, onStart, onEnd }: SuudoActionProps) {
  const ends = clip.parts.at(-1)?.repeats === false && (done > 0 || clip.parts.every(({ repeats }) => !repeats));
  useEffect(() => {
    if (!ends) return;
    const timer = setTimeout(onEnd, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [ends, onEnd]);
  return <Image source={clip.still} onLoad={onStart} fadeDuration={0} style={{ width: clip.width * scale, height: clip.height * scale }} />;
}
