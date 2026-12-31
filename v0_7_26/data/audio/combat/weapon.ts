import type { CombatSoundPalette } from '../../../types/combatAudio';
import { schoolHits } from './hit';
import cuttingSpiral01Asset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-01.ogg';
import cuttingSpiral01TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-01-tail.ogg';
import cuttingSpiral02Asset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-02.ogg';
import cuttingSpiral02TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-02-tail.ogg';
import luminousProjectile04Asset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-projectile-04.ogg';
import luminousProjectile04TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-projectile-04-tail.ogg';
import luminousProjectile07Asset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-projectile-07.ogg';
import luminousProjectile07TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-projectile-07-tail.ogg';
import cuttingSpiral07Asset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-07.ogg';
import cuttingSpiral07TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/cutting-spiral-07-tail.ogg';
import steelZapline01Asset from '../../../assets/soundEffect/combat/palettes/weapon/steel-zapline-01.ogg';
import steelZapline01TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/steel-zapline-01-tail.ogg';
import sacredRitualSupport01Asset from '../../../assets/soundEffect/combat/palettes/weapon/sacred-ritual-support-01.ogg';
import sacredRitualSupport01TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/sacred-ritual-support-01-tail.ogg';
import shieldBlessingRestore04Asset from '../../../assets/soundEffect/combat/palettes/weapon/shield-blessing-restore-04.ogg';
import shieldBlessingRestore04TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/shield-blessing-restore-04-tail.ogg';
import luminousBlessingStrikeRestore01Asset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-blessing-strike-restore-01.ogg';
import luminousBlessingStrikeRestore01TailAsset from '../../../assets/soundEffect/combat/palettes/weapon/luminous-blessing-strike-restore-01-tail.ogg';

export const weaponAudio: CombatSoundPalette = {
  name: 'weapon',
  contact: schoolHits.weapon,
  release: [],
  impact: [
    {
      name: 'weapon-cutting-spiral-01',
      file: cuttingSpiral01Asset,
      volume: 0.475,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: cuttingSpiral01TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'weapon-cutting-spiral-02',
      file: cuttingSpiral02Asset,
      volume: 0.561,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: cuttingSpiral02TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'weapon-luminous-projectile-04',
      file: luminousProjectile04Asset,
      volume: 0.376,
      onset: 0.12,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: luminousProjectile04TailAsset,
        delay: 0.44,
      },
    },
    {
      name: 'weapon-luminous-projectile-07',
      file: luminousProjectile07Asset,
      volume: 0.347,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: luminousProjectile07TailAsset,
        delay: 0.344,
      },
    },
    {
      name: 'weapon-cutting-spiral-07',
      file: cuttingSpiral07Asset,
      volume: 0.398,
      onset: 0.032,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: cuttingSpiral07TailAsset,
        delay: 0.632,
      },
    },
    {
      name: 'weapon-steel-zapline-01',
      file: steelZapline01Asset,
      volume: 0.392,
      onset: 0.036,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: steelZapline01TailAsset,
        delay: 0.636,
      },
    },
  ],
  support: [
    {
      name: 'weapon-sacred-ritual-support-01',
      file: sacredRitualSupport01Asset,
      volume: 0.117,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: sacredRitualSupport01TailAsset,
        delay: 0.344,
      },
    },
  ],
  restore: [
    {
      name: 'weapon-shield-blessing-restore-04',
      file: shieldBlessingRestore04Asset,
      volume: 0.105,
      onset: 0.016,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: shieldBlessingRestore04TailAsset,
        delay: 0.336,
      },
    },
    {
      name: 'weapon-luminous-blessing-strike-restore-01',
      file: luminousBlessingStrikeRestore01Asset,
      volume: 0.151,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      playbackRate: [1, 1],
      tail: {
        file: luminousBlessingStrikeRestore01TailAsset,
        delay: 0.356,
      },
    },
  ],
};
