import { Layers, Wifi } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';

import { brandIcons } from '@/theme/brandIcons';
import { type PointIconProps } from '@/types/connection';

export function PointIcon({ point, color, size }: PointIconProps) {
  if (point === 'internet') return <Wifi color={color} size={size} />;
  if (point === 'pios') return <Layers color={color} size={size} />;
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      <Path d={point === 'pi' ? brandIcons.raspberryPi : brandIcons.tailscale} fill={color} />
    </Svg>
  );
}
