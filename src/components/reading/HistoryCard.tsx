import { useState } from 'react';
import { View } from 'react-native';

import { HistoryGraph } from './HistoryGraph';
import { Incident } from './Incident';
import { Card } from '@/components/Card';
import { Label } from '@/components/Label';
import { useHistory } from '@/hooks/useHistory';
import { clockTime, inWords } from '@/services/amounts';
import { graphOf } from '@/services/graph';
import { useTheme } from '@/theme/useTheme';
import { type HistoryCardProps } from '@/types/reading';
import { type GraphPoint } from '@/types/readings';

/** A little room above the highest value, where a graph has no fixed top. */
const HEADROOM = 1.15;

/** The last day of a reading: its line, and the lowest, average and highest value. */
export function HistoryCard({ series, info, old }: HistoryCardProps) {
  const { colors, unit } = useTheme();
  const { history, failed } = useHistory(series);
  const [picked, setPicked] = useState<GraphPoint | null>(null);
  if (!history) {
    if (failed || old) return <Incident act="noAnswer">I can’t get this graph right now.</Incident>;
    return <Incident act="check">One moment, I’m getting this graph.</Incident>;
  }
  const graph = graphOf(history);
  if (!graph) return <Incident act="good">I’ve only just started recording. The graph begins in a few minutes.</Incident>;

  const write = (value: number) => inWords(info.write(value));
  const title = graph.first ? (graph.hours === 1 ? 'First hour' : `First ${graph.hours} hours`) : 'Last 24 hours';
  const numbers = [
    ['Lowest', graph.lowest],
    ['Average', graph.average],
    ['Highest', graph.highest],
  ] as const;
  const shown = picked ? (picked.value === null ? 'No value' : write(picked.value)) : info.now === null ? 'Not found' : write(info.now);
  const end = graph.points.at(-1);
  return (
    <>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Label kind="strong">{title}</Label>
          <Label kind="strong">{shown}</Label>
        </View>
        <HistoryGraph
          points={graph.points}
          top={info.top ?? Math.max(1, graph.highest * HEADROOM)}
          limit={info.limit}
          color={colors.reading[info.kind]}
          label={`${info.title}, ${title}. ${numbers.map(([name, value]) => `${name} ${write(value)}`).join(', ')}`}
          onPick={setPicked}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Label kind="small" color={colors.muted}>{`${graph.hours} h ago`}</Label>
          {picked && <Label kind="small">{clockTime(new Date(picked.time))}</Label>}
          <Label kind="small" color={colors.muted}>
            {old && end ? clockTime(new Date(end.time)) : 'Now'}
          </Label>
        </View>
        <View style={{ flexDirection: 'row', paddingTop: unit }}>
          {numbers.map(([name, value], index) => (
            <View key={name} style={{ flex: 1, alignItems: 'center', borderLeftWidth: index > 0 ? 1 : 0, borderColor: colors.line }}>
              <Label kind="strong">{write(value)}</Label>
              <Label kind="small" color={colors.muted}>
                {name}
              </Label>
            </View>
          ))}
        </View>
      </Card>
      {info.limitText && <Label kind="small">Limit · {info.limitText}</Label>}
    </>
  );
}
