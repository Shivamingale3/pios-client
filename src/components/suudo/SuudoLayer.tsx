import { useCallback, useEffect, useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { SuudoAction } from './SuudoAction';
import { FADE_MS } from '@/hooks/useSuudoStage';
import { clipOf, fitIn } from '@/services/suudoStage';
import { type SuudoLayerProps } from '@/types/suudo';

/** One action, standing on the ground of Suudo's place. It appears when its first picture is there. */
export function SuudoLayer({ layer, box, leaving, onStart, onEnd }: SuudoLayerProps) {
  const { id, act, done } = layer;
  const clip = clipOf(act);
  const { scale, bottom } = fitIn(clip, box);
  const [seen, setSeen] = useState(false);
  const opacity = useSharedValue(0);
  const shown = seen && !leaving;

  useEffect(() => opacity.set(withTiming(shown ? 1 : 0, { duration: id === 0 ? 0 : FADE_MS })), [shown, id, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const start = useCallback(() => {
    setSeen(true);
    onStart(id);
  }, [id, onStart]);
  const end = useCallback(() => onEnd(id), [id, onEnd]);

  return (
    <Animated.View style={[{ position: 'absolute', left: (box.width - clip.width * scale) / 2, bottom }, style]}>
      <SuudoAction clip={clip} scale={scale} done={done} onStart={start} onEnd={end} />
    </Animated.View>
  );
}
