import { combatHit, combatHitPlayback } from '../../data/audio/combat/hit';
import { combatMix } from '../../data/audio/combatMix';
import { combatClipTiming } from './combatClipTiming';
import type { CombatClipLayer } from './combatClipLayers';
import type { CombatSoundClip } from '../../types/combatAudio';

export interface CombatHitLayer extends CombatClipLayer {
  stroke: number;
}

/** Sequential hits keep their level. The mixer balances contacts that actually overlap. */
export function combatHitLayers(
  contacts: readonly number[],
  weight: number,
  pan: number,
  seed: number,
  clip: CombatSoundClip = combatHit,
): CombatHitLayer[] {
  const range = clip.playbackRate ?? combatMix.attackPlaybackRate;
  return contacts.map((contact, index) => {
    const stroke = Math.max(0, contact - combatHitPlayback.advance);
    const hash = Math.imul(seed ^ Math.imul(index + 1, 374761393), 668265263) >>> 0;
    const rate = range[0] + (range[1] - range[0]) * (hash / 4294967296);
    const playback = combatClipTiming(clip, stroke, rate);
    return {
      clip,
      stroke,
      volume: clip.volume * weight,
      options: {
        bus: 'combat',
        group: 'combat:hit',
        mixGroup: 'contact',
        layer: 'body',
        importance: 0.55,
        ...playback,
        contactAt: Math.max(0, ((clip.onset ?? 0) - playback.offset) / rate),
        pan,
        fadeIn: 0.002,
        fadeOut: 0.012,
      },
    };
  });
}
