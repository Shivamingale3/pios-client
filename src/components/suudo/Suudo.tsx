import { View } from 'react-native';

import { SuudoLayer } from './SuudoLayer';
import { useSuudoStage } from '@/hooks/useSuudoStage';
import { type SuudoProps } from '@/types/suudo';

/** Suudo in its place, doing what the moment asks for. */
export function Suudo({ act, box, wakes, notes }: SuudoProps) {
  const { layers, started, onStart, onEnd } = useSuudoStage({ act, wakes, notes });
  return (
    <View style={{ width: box.width, height: box.height, pointerEvents: 'none' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {layers.map((layer, index) => (
        <SuudoLayer
          key={layer.id}
          layer={layer}
          box={box}
          leaving={started && index < layers.length - 1}
          onStart={onStart}
          onEnd={onEnd}
        />
      ))}
    </View>
  );
}
