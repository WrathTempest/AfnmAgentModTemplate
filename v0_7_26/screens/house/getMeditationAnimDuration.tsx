export const MEDITATION_ANIM_MAX_DURATION = 3;
export const MEDITATION_ANIM_MIN_DURATION = 0.7;

export const getMeditationAnimDuration = (restoredDelta: number, maxQi: number): number =>
  Math.max(MEDITATION_ANIM_MIN_DURATION, (restoredDelta / maxQi) * MEDITATION_ANIM_MAX_DURATION);
