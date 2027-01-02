import Svg, { Circle, ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';
import { type DiskDrawingProps } from '@/types/drawings';

/** An SSD that fills from the left, or the platter of a hard disk with the used part of it. */
export function DiskDrawing(props: DiskDrawingProps) {
  return props.disk.kind === 'ssd' ? <SsdDrawing {...props} /> : <PlatterDrawing {...props} />;
}

const SSD = 'M5 6h74a4 4 0 0 1 4 4v5a5 5 0 0 0 0 10v5a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z';
const LEFT = 1;
const WIDE = 82;

function SsdDrawing({ disk, color, behind, base }: DiskDrawingProps) {
  const { colors } = useTheme();
  const clip = `ssd-${disk.id}`;
  const limit = LEFT + (WIDE * disk.fullAt) / 100;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 84 40">
      <Defs>
        <ClipPath id={clip}>
          <Path d={SSD} />
        </ClipPath>
      </Defs>
      <Path d={SSD} fill={base ?? colors.raised} />
      {disk.space && <Rect x={LEFT} y={6} width={(WIDE * Math.min(100, disk.space.percent)) / 100} height={28} fill={color} clipPath={`url(#${clip})`} />}
      <Path d="M8 12h16v16H8ZM29 12h16v16H29ZM52 14h11v12H52Z" fill={behind} opacity={0.82} />
      <Path d="M78 9v6M78 25v6" stroke={colors.muted} strokeWidth={5} strokeDasharray={[1.7, 1.2]} />
      <Path d={`M${limit} 2v36`} stroke={colors.mark} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

const RADIUS = 20;
const AROUND = 2 * Math.PI * RADIUS;

function PlatterDrawing({ disk, color, behind, base }: DiskDrawingProps) {
  const { colors } = useTheme();
  const used = ((disk.space?.percent ?? 0) / 100) * AROUND;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 60 60">
      <Circle cx={30} cy={30} r={27} fill={base ?? colors.raised} />
      {used > 0 && (
        <Circle cx={30} cy={30} r={RADIUS} fill="none" stroke={color} strokeWidth={10} strokeDasharray={[used, AROUND]} transform="rotate(-90 30 30)" />
      )}
      <Circle cx={30} cy={30} r={7} fill={behind} />
      <Circle cx={30} cy={30} r={2.6} fill={colors.muted} />
      <Path d="M54 53L38 37" stroke={colors.text} strokeWidth={3.4} strokeLinecap="round" />
      <Circle cx={54} cy={53} r={4.4} fill={colors.text} />
    </Svg>
  );
}
