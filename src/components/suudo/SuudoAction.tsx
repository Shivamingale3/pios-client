import { Canvas, Circle, Fill, FilterMode, Group, ImageShader, MipmapMode, RadialGradient, Shader, Skia, vec } from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

import { useSuudoAction } from '@/hooks/useSuudoAction';
import { type SuudoActionProps } from '@/types/suudo';

// Each video holds the colours on top and how see-through they are below. The edges of that
// lower part are stretched a little, because a video never stores pure black and white.
const cutOut = Skia.RuntimeEffect.Make(`
uniform shader now;
uniform shader before;
uniform float shown;
uniform float tall;

half4 join(half3 colour, half mask) {
  half seen = saturate((mask - 0.03) / 0.94);
  return half4(colour * seen, seen);
}

half4 main(float2 at) {
  if (at.y < 0.5 || at.y > tall - 0.5) return half4(0);
  float2 below = at + float2(0, tall);
  half4 newest = join(now.eval(at).rgb, now.eval(below).g);
  half4 last = join(before.eval(at).rgb, before.eval(below).g);
  return mix(last, newest, half(shown));
}`);

const smooth = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

/** Suudo doing something, from its videos, on whatever is behind it. */
export function SuudoAction({ clip, tall: wanted, done, onEnd }: SuudoActionProps) {
  const { now, before, shown, shadow } = useSuudoAction({ clip, done, onEnd });
  const { width, height: tall } = clip;
  const scale = wanted / clip.tall;
  const uniforms = useDerivedValue(() => ({ shown: shown.get(), tall }));
  const ground = useDerivedValue(() => {
    const { x, y, halfWidth, halfHeight } = shadow.get();
    return [{ translateX: x }, { translateY: y }, { scaleX: halfWidth }, { scaleY: halfHeight }];
  });
  if (!cutOut) throw new Error("Suudo's see-through drawing doesn't work on this phone");

  return (
    <Canvas style={{ width: width * scale, height: tall * scale }}>
      <Group transform={[{ scale }]}>
        <Group transform={ground}>
          <Circle c={vec(0, 0)} r={1}>
            <RadialGradient c={vec(0, 0)} r={1} colors={['#00000077', '#00000044', '#00000000']} positions={[0, 0.6, 1]} />
          </Circle>
        </Group>
        <Fill>
          <Shader source={cutOut} uniforms={uniforms}>
            <ImageShader image={now} sampling={smooth} />
            <ImageShader image={before} sampling={smooth} />
          </Shader>
        </Fill>
      </Group>
    </Canvas>
  );
}
