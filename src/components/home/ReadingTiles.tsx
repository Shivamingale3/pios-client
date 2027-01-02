import { useWindowDimensions, View } from 'react-native';

import { emptyTiles, tilesOf } from './tileItems';
import { ReadingTile } from './ReadingTile';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { useTheme } from '@/theme/useTheme';
import { type ReadingTilesProps } from '@/types/home';

const PER_ROW = 2;

/** The readings, two in a row. They share the height that is left. */
export function ReadingTiles({ compact, old, onOpen }: ReadingTilesProps) {
  const { scheme, colors, unit } = useTheme();
  const { height } = useWindowDimensions();
  const { readings } = useSharedConnection();
  const tiles = readings ? tilesOf(readings, colors.reading, old) : emptyTiles(colors.reading);
  const rows = Array.from({ length: Math.ceil(tiles.length / PER_ROW) }, (_, row) => tiles.slice(row * PER_ROW, (row + 1) * PER_ROW));
  return (
    <View style={{ flexGrow: 1, gap: unit * 2.8, opacity: old ? (scheme === 'dark' ? 0.67 : 0.8) : 1 }}>
      {rows.map((row) => (
        <View key={row[0]?.name} style={{ flexGrow: 1, flexBasis: height * (compact ? 0.1 : 0.125), flexDirection: 'row', gap: unit * 3 }}>
          {row.map(({ series, ...tile }) => (
            <ReadingTile key={tile.name} {...tile} compact={compact} onPress={() => onOpen(series)} />
          ))}
          {row.length < PER_ROW && <View style={{ flex: 1 }} />}
        </View>
      ))}
    </View>
  );
}
