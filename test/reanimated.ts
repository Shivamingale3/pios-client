import { type ComponentType, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';

/** Animations without a phone: each one is at its end straight away. */

interface SharedValue<Value> {
  get: () => Value;
  set: (value: Value) => void;
}

function makeShared<Value>(first: Value): SharedValue<Value> {
  let value = first;
  return { get: () => value, set: (next) => void (value = next) };
}

export const useSharedValue = <Value>(first: Value) => useState(() => makeShared(first))[0];
export const useAnimatedRef = <Target>() => useRef<Target>(null);
export const useAnimatedStyle = <Style>(read: () => Style) => read();
export const useAnimatedProps = useAnimatedStyle;
export const useDerivedValue = <Value>(read: () => Value) => makeShared(read());
export const useFrameCallback = () => undefined;
export const measure = () => null;
export const cancelAnimation = () => undefined;

export function withTiming<Value>(to: Value, _timing?: object, onEnd?: (finished: boolean) => void): Value {
  if (onEnd) setTimeout(() => onEnd(true), 0);
  return to;
}
export const withRepeat = <Value>(animation: Value) => animation;
export const withDelay = <Value>(_wait: number, animation: Value) => animation;
export const withSequence = <Value>(...steps: Value[]) => steps.at(-1);

const line = (value: number) => value;
export const Easing = { linear: line, ease: line, inOut: () => line, bezier: () => line };
export const FadeIn = { duration: () => undefined };

const same = <Props>(component: ComponentType<Props>) => component;
export const createAnimatedComponent = same;
const Animated = { View, ScrollView, createAnimatedComponent: same };
export default Animated;
