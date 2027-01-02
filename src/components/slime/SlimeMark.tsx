import { useEffect } from 'react';
import { useDerivedValue, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { SlimeFigure } from './SlimeFigure';
import { HEADER_CUT, headerPose, headerSize, SLIME_UNITS } from '@/services/slimePose';
import { useTheme } from '@/theme/useTheme';

const BLINK_EVERY_MS = 4100;
const LID_MS = 100;
/** Only what is seen of it: the room above its head would push it out of line with the words. */
const WIDE = 344;
const TALL = 198;

/** The logo next to "PiOS": the slime, awake. It blinks now and then. */
export function SlimeMark() {
  const { unit } = useTheme();
  const lids = useSharedValue(1);
  const pose = useDerivedValue(() => headerPose(lids.get()));

  useEffect(() => {
    const timing = { duration: LID_MS };
    const timer = setInterval(() => lids.set(withSequence(withTiming(0, timing), withTiming(1, timing))), BLINK_EVERY_MS);
    return () => clearInterval(timer);
  }, [lids]);

  return <SlimeFigure pose={pose} unit={headerSize(unit) / SLIME_UNITS} wide={WIDE} tall={TALL} cut={HEADER_CUT} />;
}
