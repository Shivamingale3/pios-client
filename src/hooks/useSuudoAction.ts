import { Skia, type SkImage } from '@shopify/react-native-skia';
import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { type FrameInfo, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { useSuudoVideos } from './useSuudoVideos';
import { pictureDue } from '@/services/suudoPictures';
import { nextTurn, playerKey, shadowBetween } from '@/services/suudoTurns';
import { type PlayingState, type SuudoActionProps, type SuudoPictures, type SuudoReport } from '@/types/suudo';

const FADE_MS = 130;
/** More than one picture was skipped (30 a second). */
const LATE_MS = 50;
/** A player that went back is ready once it's here again. */
const AT_START_MS = 100;
/** How quickly the shadow follows. */
const SHADOW_MS = 90;

const NO_SHADOW = { x: 0, y: 0, halfWidth: 0, halfHeight: 0 };
const BEFORE_START: PlayingState = { turn: { part: 0, second: false }, next: null, clock: 0, drawn: -1, first: null, late: 0, ended: false };

function emptyPicture(): SkImage {
  const surface = Skia.Surface.Make(1, 1);
  if (!surface) throw new Error("Couldn't make a picture to draw Suudo in");
  return surface.makeImageSnapshot();
}

/** Plays the parts of an action in order. Each part takes over when it has a picture. */
export function useSuudoAction({ clip, done, onEnd }: Omit<SuudoActionProps, 'tall'>): SuudoPictures {
  const [part, setPart] = useState(0);
  const players = useSuudoVideos(clip.parts, part);
  const [empty] = useState(emptyPicture);
  const now = useSharedValue(empty);
  const before = useSharedValue(empty);
  const shown = useSharedValue(1);
  const over = useSharedValue(done);
  const shadow = useSharedValue(NO_SHADOW);
  const playing = useSharedValue(BEFORE_START);
  const parts = useMemo(() => clip.parts.map(({ length, repeats, shadow: below }) => ({ length, repeats, below })), [clip]);

  useEffect(() => over.set(done), [over, done]);

  // An iPhone stops videos when the app is left, and doesn't go on by itself
  useEffect(() => {
    const resume = () => {
      'worklet';
      const { turn, ended } = playing.get();
      if (!ended) players.get()[playerKey(turn)]?.play();
    };
    const watch = AppState.addEventListener('change', (state) => {
      if (state === 'active') scheduleOnUI(resume);
    });
    return () => watch.remove();
  }, [players, playing]);

  const tellEnd = (report: SuudoReport) => onEnd?.(report);

  useFrameCallback(({ timeSincePreviousFrame, timeSinceFirstFrame }: FrameInfo) => {
    const state = { ...playing.get() };
    const video = players.get()[playerKey(state.turn)];
    const current = parts[state.turn.part];
    if (!video || !current) return;
    const gap = timeSincePreviousFrame ?? 0;
    if (shown.get() < 1) shown.set(Math.min(1, shown.get() + gap / FADE_MS));
    if (state.first === null && !video.isPlaying()) video.play();

    const show = (picture: SkImage) => {
      if (now.get() !== before.get() && now.get() !== empty) now.get().dispose();
      now.set(picture);
    };

    if (state.first !== null) state.clock += gap;
    const picture = pictureDue(video, state.clock, state.drawn);
    if (picture) {
      const time = video.currentTime();
      if (state.first === null) state.first = timeSinceFirstFrame;
      else if (time - state.drawn > LATE_MS) state.late += 1;
      state.drawn = time;
      show(picture);
    }

    // Without a picture there is nothing that could have a shadow
    if (state.first === null) return;
    const share = Math.min(1, Math.max(0, state.drawn / current.length));
    const below = shadowBetween(current.below.from, current.below.to, share * share * (3 - 2 * share));
    const follow = shadow.get().halfWidth === 0 ? 1 : Math.min(1, gap / SHADOW_MS);
    shadow.set(shadowBetween(shadow.get(), below, follow));

    const stopped = state.first !== null && !video.isPlaying();
    const wanted = nextTurn(parts, state.turn, stopped ? current.length : state.drawn, over.get());
    if (wanted && (!state.next || wanted.part > state.next.part)) state.next = wanted;

    const next = state.next && players.get()[playerKey(state.next)];
    const length = state.next && parts[state.next.part]?.length;
    if (state.next && next && length) {
      if (!next.isPlaying() && next.currentTime() < AT_START_MS) next.play();
      const first = pictureDue(next, 0, -1);
      if (first && next.isPlaying() && next.currentTime() < length) {
        if (before.get() !== empty) before.get().dispose();
        before.set(now.get());
        now.set(first);
        shown.set(0);
        video.pause();
        video.seek(0);
        if (state.next.part !== state.turn.part) scheduleOnRN(setPart, state.next.part);
        state.turn = state.next;
        state.next = null;
        state.clock = next.currentTime();
        state.drawn = next.currentTime();
      } else first?.dispose();
    } else if (!state.next && !current.repeats && state.turn.part === parts.length - 1 && !state.ended && (stopped || state.drawn >= current.length - LATE_MS)) {
      state.ended = true;
      scheduleOnRN(tellEnd, { firstPicture: state.first ?? 0, late: state.late });
    }
    playing.set(state);
  });

  return { now, before, shown, shadow };
}
