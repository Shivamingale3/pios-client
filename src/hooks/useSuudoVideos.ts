import { Skia, type Video } from '@shopify/react-native-skia';
import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';
import { createWorkletRuntime, scheduleOnRN, scheduleOnRuntime, type WorkletRuntime } from 'react-native-worklets';

import { type PlayerName, type Players, type SuudoVideos } from '@/types/suudo';

const NAMES: readonly PlayerName[] = ['start', 'roundA', 'roundB', 'end'];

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

function warn(name: PlayerName, problem: string) {
  console.warn(`Suudo's video "${name}" didn't open: ${problem}`);
}

function close(videos: Partial<SuudoVideos>) {
  const open = Object.values(videos);
  open.forEach((video) => video.pause());
  setTimeout(() => open.forEach((video) => video.dispose()), CLOSE_AFTER_MS);
}

/** The players of one action, or null until all of them are open. */
export function useSuudoVideos(sources: Players<number>): SuudoVideos | null {
  const [videos, setVideos] = useState<SuudoVideos | null>(null);

  useEffect(() => {
    const opened: Partial<SuudoVideos> = {};
    let closed = false;

    const keep = (name: PlayerName, video: Video) => {
      if (closed) return close({ [name]: video });
      opened[name] = video;
      const { start, roundA, roundB, end } = opened;
      if (start && roundA && roundB && end) setVideos({ start, roundA, roundB, end });
    };
    const open = (name: PlayerName, address: string) => {
      'worklet';
      try {
        const video = Skia.Video(address);
        // Only in a browser it has to be waited for; this thread has no Promise to compare with
        if (!('then' in video)) scheduleOnRN(keep, name, video);
      } catch (error) {
        // Without this the whole app would close. Suudo is only an extra, so its place stays empty
        scheduleOnRN(warn, name, String(error));
      }
    };
    NAMES.forEach((name) => scheduleOnRuntime(openerRuntime(), open, name, addressOf(sources[name])));

    return () => {
      closed = true;
      close(opened);
    };
  }, [sources]);

  return videos;
}
