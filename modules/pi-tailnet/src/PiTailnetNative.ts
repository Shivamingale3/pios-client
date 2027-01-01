import { requireNativeModule } from 'expo';

// The functions Swift and Kotlin offer. Options and replies are JSON text that Go reads and makes.
export interface PiTailnetNative {
  start(options: string, logLevel: string): Promise<void>;
  status(): Promise<string>;
  request(options: string): Promise<string>;
  forget(): Promise<void>;
  /** Milliseconds since the phone started. Unlike the clock, nobody can change it. */
  uptime(): number;
}

export default requireNativeModule<PiTailnetNative>('PiTailnet');
