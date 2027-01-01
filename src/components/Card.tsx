import { type ReactNode } from 'react';
import { View } from 'react-native';

import { Label } from './Label';
import { useTheme } from '@/theme/useTheme';
import { type IconCardProps } from '@/types/components';

export function Card({ children }: { children: ReactNode }) {
  const { colors, unit } = useTheme();
  return (
    <View style={{ gap: unit * 2, padding: unit * 3.4, borderRadius: unit * 5, backgroundColor: colors.card }}>
      {children}
    </View>
  );
}

export function IconCard({ icon: Icon, title, children }: IconCardProps) {
  const { colors, unit } = useTheme();
  return (
    <Card>
      <View
        style={{
          width: unit * 10,
          height: unit * 10,
          borderRadius: unit * 2.5,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.raised,
        }}
      >
        <Icon color={colors.good} size={unit * 6} />
      </View>
      <Label kind="strong">{title}</Label>
      <Label color={colors.muted}>{children}</Label>
    </Card>
  );
}
