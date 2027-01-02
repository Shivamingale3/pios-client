import { Skia, type SkImage } from '@shopify/react-native-skia';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { type FrameInfo, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useSuudoVideos } from './useSuudoVideos';
import { pictureDue } from '@/services/suudoPictures';
import { nextPlayer } from '@/services/suudoTurns';
import { type PlayingState, type SuudoActionProps, type SuudoPictures } from '@/types/suudo';

const FADE_MS = 130;
/** More than one picture was skipped (30 a second). */
const LATE_MS = 50;
/** A player that went back is ready once it's here again. */
const AT_START_MS = 100;

const BEFORE_START: PlayingState = { player: 'start', next: null, clock: 0, drawn: -1, first: null, late: 0, ended: false };

function emptyPicture(): SkImage {
  const surface = Skia.Surface.Make(1, 1);
  if (!surface) throw new Error("Couldn't make a picture to draw Suudo in");
  return surface.makeImageSnapshot();
}

/** Plays an action: starts, repeats while it lasts, and ends. Each part takes over when it has a picture. */
export function useSuudoAction({ clip, finishing, onEnd }: Omit<SuudoActionProps, 'width'>): SuudoPictures {
  const videos = useSuudoVideos(clip.sources);
  const [empty] = useState(emptyPicture);
  const now = useSharedValue(empty);
  const before = useSharedValue(empty);
  const shown = useSharedValue(1);
  const hurry = useSharedValue(finishing);
  const playing = useSharedValue(BEFORE_START);
  const { lengths } = clip;

  useEffect(() => hurry.set(finishing), [hurry, finishing]);

  // An iPhone stops videos when the app is left, and doesn't go on by itself
  useEffect(() => {
    if (!videos) return;
    const resume = () => {
      'worklet';
      const { player, ended } = playing.get();
      if (!ended) videos[player].play();
    };
    scheduleOnUI(resume);
    const watch = AppState.addEventListener('change', (state) => {
      if (state === 'active') scheduleOnUI(resume);
    });
    return () => watch.remove();
  }, [videos, playing]);

  useFrameCallback(({ timeSincePreviousFrame, timeSinceFirstFrame }: FrameInfo) => {
    if (!videos) return;
    const gap = timeSincePreviousFrame ?? 0;
    const state = { ...playing.get() };
    if (shown.get() < 1) shown.set(Math.min(1, shown.get() + gap / FADE_MS));

    const show = (picture: SkImage) => {
      if (now.get() !== before.get() && now.get() !== empty) now.get().dispose();
      now.set(picture);
    };

    const video = videos[state.player];
    if (state.first !== null) state.clock += gap;
    const picture = pictureDue(video, state.clock, state.drawn);
    if (picture) {
      const time = video.currentTime();
      if (state.first === null) state.first = timeSinceFirstFrame;
      else if (time - state.drawn > LATE_MS) state.late += 1;
      state.drawn = time;
      show(picture);
    }

    const over = state.first !== null && !video.isPlaying();
    const wanted = nextPlayer(state.player, over ? lengths[state.player] : state.drawn, lengths[state.player], hurry.get());
    if (wanted && state.next !== 'end') state.next = wanted;

    if (state.next) {
      const next = videos[state.next];
      if (!next.isPlaying() && next.currentTime() < AT_START_MS) next.play();
      const first = pictureDue(next, 0, -1);
      if (first && next.isPlaying() && next.currentTime() < lengths[state.next]) {
        if (before.get() !== empty) before.get().dispose();
        before.set(now.get());
        now.set(first);
        shown.set(0);
        video.pause();
        video.seek(0);
        state.player = state.next;
        state.next = null;
        state.clock = next.currentTime();
        state.drawn = next.currentTime();
      } else first?.dispose();
    } else if (state.player === 'end' && !state.ended && (over || state.drawn >= lengths.end - LATE_MS)) {
      state.ended = true;
      scheduleOnRN(onEnd, { firstPicture: state.first ?? 0, late: state.late });
    }
    playing.set(state);
  });

  return { now, before, shown };
}
