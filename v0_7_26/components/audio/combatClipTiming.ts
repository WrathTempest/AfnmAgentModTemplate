import type { CombatSoundClip } from '../../types/combatAudio';

/** Align the recorded attack with the visual stroke, including immediate casts.
 * If the prelude cannot fit before the stroke, skip only the excess prelude.
 * Clamping the delay alone would leave the audible attack late.
 */
export function combatClipTiming(clip: CombatSoundClip, stroke: number, rate = 1) {
  const lead = (clip.onset ?? 0) / rate;
  return {
    delay: Math.max(0, stroke - lead),
    offset: Math.max(0, lead - stroke) * rate,
    playbackRate: rate,
  };
}
