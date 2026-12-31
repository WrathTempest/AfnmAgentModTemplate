import { interpolate } from '../../../../../util/worldSceneAnimation';

/** The authored gestures accelerate from rest and settle at the end. */
export const ease = (time: number, start: number, end: number) =>
  interpolate((time - start) / (end - start), 'smoothstep');

export const smoothStep = (start: number, end: number) => (time: number) => ease(time, start, end);

export const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
export const arc = (progress: number) => 4 * progress * (1 - progress);
export const pulse = (time: number, start: number, apex: number, end: number) =>
  ease(time, start, apex) - ease(time, apex, end);
export const peak = (start: number, apex: number, end: number) => (time: number) =>
  pulse(time, start, apex, end);
export const hold = (time: number, start: number, end: number, ramp = 0.5) =>
  ease(time, start, start + ramp) - ease(time, end - ramp, end);
export const windowed =
  (start: number, end: number, ramp = 0.5) =>
  (time: number) =>
    hold(time, start, end, ramp);

/** Ease into a pose, hold it, then release it at a different speed. */
export const envelope =
  (start: number, ready: number, release: number, end: number) => (time: number) =>
    ease(time, start, ready) - ease(time, release, end);

export const fadeOut = (start: number, end: number) => (time: number) => 1 - ease(time, start, end);

/** Sum consecutive gestures. Overlapping beats preserve the motion of both. */
export function beats(...timings: [start: number, apex: number, end: number][]) {
  return (time: number) =>
    timings.reduce((sum, [start, apex, end]) => sum + pulse(time, start, apex, end), 0);
}

/** Independent fade ramps can overlap on a brief gesture. */
export function fadeWindow(time: number, start: number, end: number, ramp = 0.45) {
  return ease(time, start, start + ramp) * (1 - ease(time, end - ramp, end));
}
