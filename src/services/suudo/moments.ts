import { check, good, link, noAnswer, noNet, offline } from './home';
import { asleep, denied, face, guard, rise, thumb } from './lock';
import { bow, meet } from './setup';
import { type SuudoMoment } from '@/types/suudo';

/** What Suudo does on the screens that the app has now, to try out. */
export const moments: readonly SuudoMoment[] = [
  { when: 'Locked, nobody there', clip: asleep },
  { when: 'Looking for your face', clip: face },
  { when: 'Waiting for your finger', clip: thumb },
  { when: 'Not recognised', clip: denied },
  { when: 'Too many tries, please wait', clip: guard },
  { when: 'Unlocked', clip: rise },
  { when: 'Everything is fine', clip: good },
  { when: 'Checking the Pi', clip: check },
  { when: 'This phone is offline', clip: noNet },
  { when: 'Tailscale is off', clip: link },
  { when: "The Pi can't be reached", clip: offline },
  { when: "PiOS doesn't answer", clip: noAnswer },
  { when: 'First start: connecting', clip: meet },
  { when: 'First start: welcome', clip: bow },
];
