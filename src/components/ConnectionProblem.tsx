import { Button } from './Button';
import { Card } from './Card';
import { Label } from './Label';
import { describeError } from '@/services/messages';
import { useSession } from '@/state/SessionProvider';
import { type ConnectionProblemProps } from '@/types/components';

/** What is wrong on the way to the Pi, with the button that fixes it. */
export function ConnectionProblem({ connection, error }: ConnectionProblemProps) {
  const { disconnect } = useSession();
  return (
    <Card>
      <Label kind="strong" live>
        {describeError(error)}
      </Label>
      {error.code === 'disconnected' ? (
        <Button title="Scan a new code" onPress={() => void disconnect()} />
      ) : (
        <Button title="Try again" busy={connection.checking} onPress={() => void connection.check()} />
      )}
    </Card>
  );
}
