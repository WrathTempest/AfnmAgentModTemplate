import type { CombatSoundPalette } from '../../../types/combatAudio';
import { buffSounds, healSounds } from './support';
import arcaneBlast03Asset from '../../../assets/soundEffect/combat/palettes/neutral/arcane-blast-03.ogg';
import arcaneBlast03TailAsset from '../../../assets/soundEffect/combat/palettes/neutral/arcane-blast-03-tail.ogg';
import energyRush04Asset from '../../../assets/soundEffect/combat/palettes/neutral/energy-rush-04.ogg';
import energyRush04TailAsset from '../../../assets/soundEffect/combat/palettes/neutral/energy-rush-04-tail.ogg';
import luminousProjectile12Asset from '../../../assets/soundEffect/combat/palettes/neutral/luminous-projectile-12.ogg';
import luminousProjectile12TailAsset from '../../../assets/soundEffect/combat/palettes/neutral/luminous-projectile-12-tail.ogg';
import monolithCrush02Asset from '../../../assets/soundEffect/combat/palettes/neutral/monolith-crush-02.ogg';
import monolithCrush02TailAsset from '../../../assets/soundEffect/combat/palettes/neutral/monolith-crush-02-tail.ogg';
import monolithCrush03Asset from '../../../assets/soundEffect/combat/palettes/neutral/monolith-crush-03.ogg';
import monolithCrush03TailAsset from '../../../assets/soundEffect/combat/palettes/neutral/monolith-crush-03-tail.ogg';

export const neutralAudio: CombatSoundPalette = {
  name: 'neutral',
  release: [],
  impact: [
    {
      name: 'neutral-arcane-blast-03',
      file: arcaneBlast03Asset,
      volume: 0.22442,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: arcaneBlast03TailAsset,
        delay: 0.284,
      },
    },
    {
      name: 'neutral-energy-rush-04',
      file: energyRush04Asset,
      volume: 0.21168,
      onset: 0.024,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: energyRush04TailAsset,
        delay: 0.284,
      },
    },
    {
      name: 'neutral-luminous-projectile-12',
      file: luminousProjectile12Asset,
      volume: 0.1764,
      onset: 0.028,
      minStrength: 0,
      timing: 'emission',
      tail: {
        file: luminousProjectile12TailAsset,
        delay: 0.288,
      },
    },
    {
      name: 'neutral-monolith-crush-02',
      file: monolithCrush02Asset,
      volume: 0.23814,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: monolithCrush02TailAsset,
        delay: 0.624,
      },
    },
    {
      name: 'neutral-monolith-crush-03',
      file: monolithCrush03Asset,
      volume: 0.24696,
      onset: 0.024,
      minStrength: 0.68,
      timing: 'emission',
      tail: {
        file: monolithCrush03TailAsset,
        delay: 0.624,
      },
    },
  ],
  support: buffSounds,
  restore: healSounds,
};
