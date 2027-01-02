import Svg, { Path, Rect } from 'react-native-svg';

import { type LogoProps } from '@/types/components';

/** The PiOS logo on its own. */
export function Logo({ size, color, behind }: LogoProps) {
  return (
    <Svg viewBox="0 0 32 32" style={{ width: size, aspectRatio: 1 }}>
      <Path d="M8 4h16l4 7v14a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V11Z" fill={color} />
      <Rect x="8" y="13" width="16" height="11" rx="2" fill={behind} />
      <Path
        d="M12 21v-4.5h8V21M10.8 16.5h10.4"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
