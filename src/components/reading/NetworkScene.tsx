import { Circle, G, Path, Rect } from 'react-native-svg';

import { DrawnText } from './DrawnText';
import { SceneFrame } from './SceneFrame';
import { Flow } from '@/components/drawings/Flow';
import { inWords, speed } from '@/services/amounts';
import { type SceneProps } from '@/types/drawings';

const BOX = { width: 220, height: 112 };
const GLOBE = 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20';

/** What goes between the internet, the Pi and this phone. */
export function NetworkScene({ readings, color, soft, behind, still }: SceneProps) {
  const { network } = readings;
  const down = speed(network?.downBytesPerSecond ?? 0);
  const up = speed(network?.upBytesPerSecond ?? 0, network?.downBytesPerSecond);
  const quiet = still || network === null;
  return (
    <SceneFrame
      amount={down}
      text={network ? `Coming down. ${inWords(up)} is going up.` : 'The Pi has no network now.'}
      box={BOX}
      color={color}
      soft={soft}
    >
      <G transform="translate(0 -32)">
        <Path d="M44 68h44M44 92h44M132 80h44" stroke={color} strokeWidth={2.5} opacity={0.35} />
        <Flow path="M44 68h44" color={color} still={quiet} />
        <Flow path="M88 92H44" color={color} still={quiet} up />
        <Flow path="M132 80h44" color={color} still={still} up />
        <Circle cx={24} cy={80} r={21} fill={color} />
        <Path d={GLOBE} transform="translate(11 67) scale(1.083)" fill="none" stroke={behind} strokeWidth={2} />
        <Rect x={86} y={50} width={48} height={58} rx={9} fill="#f8faf9" />
        <Rect x={92} y={60} width={36} height={26} rx={3} fill="#0b1114" />
        <Circle cx={99} cy={67} r={2.5} fill="#56cf97" />
        <Path d="M98 97h24" stroke="#b4c0be" strokeWidth={4} strokeLinecap="round" />
        <Rect x={176} y={46} width={38} height={68} rx={8} fill={color} />
        <Rect x={180.5} y={52} width={29} height={56} rx={4} fill={behind} />
        <DrawnText x={66} y={58} size={15} color={color}>{down.value}</DrawnText>
        <DrawnText x={66} y={112} size={15} color={color}>{up.value}</DrawnText>
        <DrawnText x={28} y={136} size={15} color={color}>Internet</DrawnText>
        <DrawnText x={110} y={136} size={15} color={color}>Pi</DrawnText>
        <DrawnText x={195} y={136} size={15} color={color}>Phone</DrawnText>
      </G>
    </SceneFrame>
  );
}
