import { Skia, type Video } from '@shopify/react-native-skia';
import Constants from 'expo-constants';
import { useEffect, useRef } from 'react';
import { Image, Platform } from 'react-native';
import { type SharedValue, useSharedValue } from 'react-native-reanimated';
import { createWorkletRuntime, scheduleOnRN, scheduleOnRuntime, type WorkletRuntime } from 'react-native-worklets';

import { playerKey, playersFor } from '@/services/suudoTurns';
import { type SuudoClip, type SuudoPlayers } from '@/types/suudo';

/** Going back to the beginning may still be running in a player; it must be over before the player is gone. */
const CLOSE_AFTER_MS = 1000;

let opener: WorkletRuntime | null = null;

/** Opening a video takes a moment, so it's done beside the screen's own thread. */
function openerRuntime(): WorkletRuntime {
  opener ??= createWorkletRuntime({ name: 'suudo-videos' });
  return opener;
}

function addressOf(source: number): string {
  const uri = Image.resolveAssetSource(source)?.uri;
  if (!uri) throw new Error("A video of Suudo is missing from the app");
  // A finished Android app gives only the name of a resource
  if (Platform.OS !== 'android' || uri.includes('://')) return uri;
  const app = Constants.expoConfig?.android?.package;
  if (!app) throw new Error("The app's own name is missing, so its videos can't be found");
  return `android.resource://${app}/raw/${uri}`;
}

function warn(part: number, problem: string) {
  console.warn(`Suudo's video ${part} didn't open: ${problem}`);
}

function close(video: Video) {
  video.pause();
  setTimeout(() => video.dispose(), CLOSE_AFTER_MS);
}

/** What was asked for, and whether it's open already. */
type Opened = Map<number, Video | null>;

/** The players that an action needs while a part of it plays; the others are closed. */
export function useSuudoVideos(parts: SuudoClip['parts'], playing: number): SharedValue<SuudoPlayers> {
  const players = useSharedValue<SuudoPlayers>({});
  const openedRef = useRef<Opened>(new Map());

  useEffect(() => {
    const opened = openedRef.current;
    const share = () => players.set(Object.fromEntries([...opened].filter((entry): entry is [number, Video] => entry[1] !== null)));

    const keep = (key: number, video: Video) => {
      // Not needed any more by the time it was open
      if (opened.get(key) !== null) return close(video);
      opened.set(key, video);
      share();
    };
    const open = (key: number, part: number, address: string) => {
      'worklet';
      try {
        const video = Skia.Video(address);
        // Only in a browser it has to be waited for; this thread has no Promise to compare with
        if (!('then' in video)) scheduleOnRN(keep, key, video);
      } catch (error) {
        // Without this the whole app would close. Suudo is only an extra, so its place stays empty
        scheduleOnRN(warn, part, String(error));
      }
    };

    const needed = new Map(playersFor(parts, playing).map((turn) => [playerKey(turn), turn.part]));
    const old = [...opened].filter(([key]) => !needed.has(key));
    old.forEach(([key]) => opened.delete(key));
    if (old.length > 0) share();
    old.forEach(([, video]) => video && close(video));

    needed.forEach((part, key) => {
      const source = parts[part]?.source;
      if (source === undefined || opened.has(key)) return;
      opened.set(key, null);
      scheduleOnRuntime(openerRuntime(), open, key, part, addressOf(source));
    });
  }, [parts, playing, players]);

  useEffect(() => {
    const opened = openedRef.current;
    return () => {
      const open = [...opened.values()];
      opened.clear();
      open.forEach((video) => video && close(video));
    };
  }, [parts]);

  return players;
}
