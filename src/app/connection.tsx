import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { ConnectionRoute } from '@/components/connection/ConnectionRoute';
import { Incident } from '@/components/reading/Incident';
import { Screen } from '@/components/Screen';
import { useSituation } from '@/hooks/useSituation';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { useSession } from '@/state/SessionProvider';

/** Each point between this phone and PiOS, and how it is. */
export default function ConnectionScreen() {
  const router = useRouter();
  const { session, disconnect } = useSession();
  const { states, answerMs, error, seenAt } = useSharedConnection();
  const { situation, refresh } = useSituation(session?.user?.role === 'admin');
  const wrong = error !== null || seenAt === null;
  const { act, tint, title, text, help } = situation;
  return (
    <Screen title="Connection" tint={wrong ? tint : 'good'} onBack={() => router.back()} page>
      <ConnectionRoute states={states} answerMs={answerMs} />
      {wrong && <Incident act={act}>{`${title}. ${text}`}</Incident>}
      {wrong && help && help.kind !== 'show' && (
        <Button title={help.label} onPress={() => void (help.kind === 'scan' ? disconnect() : refresh())} />
      )}
    </Screen>
  );
}
