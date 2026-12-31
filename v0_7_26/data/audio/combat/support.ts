import type { CombatSoundClip } from '../../../types/combatAudio';
import celestialMendHeal01Asset from '../../../assets/soundEffect/combat/palettes/support/celestial-mend-heal-01.ogg';
import celestialMendHeal01TailAsset from '../../../assets/soundEffect/combat/palettes/support/celestial-mend-heal-01-tail.ogg';
import celestialMendHeal03Asset from '../../../assets/soundEffect/combat/palettes/support/celestial-mend-heal-03.ogg';
import celestialMendHeal03TailAsset from '../../../assets/soundEffect/combat/palettes/support/celestial-mend-heal-03-tail.ogg';
import buffAsset from '../../../assets/soundEffect/Buff.ogg';
import buffChimeAsset from '../../../assets/soundEffect/crafting/Buff.ogg';

export const healSounds: CombatSoundClip[] = [
  {
    name: 'support-celestial-mend-heal-01',
    file: celestialMendHeal01Asset,
    volume: 0.204,
    onset: 0.024,
    minStrength: 0,
    timing: 'emission',
    playbackRate: [1, 1],
    tail: {
      file: celestialMendHeal01TailAsset,
      delay: 0.344,
    },
  },
  {
    name: 'support-celestial-mend-heal-03',
    file: celestialMendHeal03Asset,
    volume: 0.25,
    onset: 0.004,
    minStrength: 0,
    timing: 'emission',
    playbackRate: [1, 1],
    tail: {
      file: celestialMendHeal03TailAsset,
      delay: 0.324,
    },
  },
];

export const buffSounds: CombatSoundClip[] = [
  {
    name: 'support-buff',
    file: buffAsset,
    volume: 0.153,
    onset: 0.016,
    minStrength: 0,
    timing: 'emission',
    playbackRate: [1, 1],
  },
  {
    name: 'support-buff-chime',
    file: buffChimeAsset,
    volume: 0.092,
    onset: 0.012,
    minStrength: 0,
    timing: 'emission',
    playbackRate: [1, 1],
  },
];
