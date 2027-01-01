/** Everything that can go wrong in a way the person can do something about. */
export type AppErrorCode =
  | 'not-a-code' // the QR isn't from PiOS
  | 'code-ended' // the QR was used, or is older than 24 hours
  | 'offline' // the phone has no network
  | 'no-answer' // the Pi can't be reached
  | 'disconnected' // this phone isn't on the tailnet any more, or was removed from PiOS
  | 'logged-out'
  | 'wrong-login'
  | 'wait'
  | 'unexpected';

export interface AppErrorDetails {
  waitSeconds?: number;
  triesLeft?: number;
}
