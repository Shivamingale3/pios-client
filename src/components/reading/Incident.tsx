import { Image, View } from 'react-native';

import { Card } from '@/components/Card';
import { Label } from '@/components/Label';
import { clipOf } from '@/services/suudoStage';
import { useTheme } from '@/theme/useTheme';
import { type IncidentProps } from '@/types/reading';

/** Suudo says why something isn't here (decision 74). */
export function Incident({ act, children }: IncidentProps) {
  const { unit } = useTheme();
  const size = unit * 26;
  const { still, width, height } = clipOf(act);
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit * 4 }}>
        <Image source={still} style={{ width: size, height: (size * height) / width }} />
        <View style={{ flex: 1 }}>
          <Label live>{children}</Label>
        </View>
      </View>
    </Card>
  );
}
