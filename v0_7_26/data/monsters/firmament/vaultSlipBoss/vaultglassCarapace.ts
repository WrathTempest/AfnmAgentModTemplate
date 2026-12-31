import type { Buff } from '../../../../types/buff';
import type { EnemyEntity } from '../../../../types/entity';
import type { Technique } from '../../../../types/technique';
import image from '../../../../assets/monster/Star-RivenMawCarapaceForm.png';
import { flag } from '../../../../util/flag';
import crystalPhaseIcon from '../../../../assets/monster/techniques/block2.png';
import energyPhaseIcon from '../../../../assets/monster/techniques/buff9.png';
import resonanceIcon from '../../../../assets/monster/techniques/buff3.png';
import phaseFractureIcon from '../../../../assets/monster/techniques/buff5.png';
import mawIcon1 from '../../../../assets/monster/techniques/buff12.png';
import mawIcon2 from '../../../../assets/monster/techniques/block14.png';
import mawIcon3 from '../../../../assets/monster/techniques/block15.png';
import mawIcon4 from '../../../../assets/monster/techniques/attack34.png';
import mawIcon5 from '../../../../assets/monster/techniques/buff13.png';
import mawIcon6 from '../../../../assets/monster/techniques/attack35.png';
import mawIcon7 from '../../../../assets/monster/techniques/attack36.png';
import mawIcon8 from '../../../../assets/monster/techniques/buff1.png';
import mawIcon9 from '../../../../assets/monster/techniques/attack37.png';
import starRivenMawCarapaceFormOffensiveImageAsset from '../../../../assets/monster/Star-RivenMawCarapaceForm-offensive.png';
import starRivenMawCarapaceFormHitImageAsset from '../../../../assets/monster/Star-RivenMawCarapaceForm-hit.png';

// Copied build: pillarCreation/shujingOscillator.ts. Source stance order and effects are preserved.
const crystallizedPhase: Buff = {
  name: 'Crystallized Phase',
  icon: crystalPhaseIcon,
  canStack: false,
  stats: {
    dr: {
      value: 100, // Complete damage immunity
      stat: undefined,
    },
    weakness: {
      value: 30, // Reduced power during immune phase
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate', // Remove this buff at the end of the round
    },
  ],
  stacks: 1,
};

const energizedPhase: Buff = {
  name: 'Energized Phase',
  icon: energyPhaseIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.5, // Increased power during vulnerable phase
      stat: 'power',
    },
    vulnerability: {
      value: 50, // Increased vulnerability during vulnerable phase
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate', // Remove this buff at the end of the round
    },
  ],
  stacks: 1,
};

const crystalResonance: Buff = {
  name: 'Crystal Resonance',
  icon: resonanceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03, // Power increases with each stack
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 0.6,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const phaseShiftCrystal: Technique = {
  name: 'Phase Shift: Crystal',
  icon: mawIcon1,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: crystallizedPhase,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: crystalResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crystallineRegeneration: Technique = {
  name: 'Crystalline Regeneration',
  icon: mawIcon2,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.1,
        stat: 'power',
      },
    },
  ],
};

const crystalBarrier: Technique = {
  name: 'Crystal Barrier',
  icon: mawIcon3,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const resonantSpike: Technique = {
  name: 'Resonant Spike',
  icon: mawIcon4,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const phaseShiftEnergy: Technique = {
  name: 'Phase Shift: Energy',
  icon: mawIcon5,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: energizedPhase,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: crystalResonance,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const crystalSpikeBurst: Technique = {
  name: 'Crystal Spike Burst',
  icon: mawIcon6,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const energyDischarge: Technique = {
  name: 'Energy Discharge',
  icon: mawIcon7,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const phaseFracture: Technique = {
  name: 'Phase Fracture',
  icon: mawIcon8,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Phase Fractured',
        icon: phaseFractureIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
          vulnerability: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const resonanceCascade: Technique = {
  name: 'Resonance Cascade',
  icon: mawIcon9,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: crystalResonance.name,
      },
    },
  ],
};

/*
Illustrious positive:
masterpiece, best quality, anime dark fantasy bestiary illustration, solo, full body, three-quarter view, one lean quadrupedal dragon-like predator, six hinged mandibles around one mouth, black meteorite ribcage, hooked foreclaws, long torn tail, one glowing white star in the chest, icy blue cracks, thick translucent obsidian glass plates shifting over the shoulders and ribs, narrow blue-white energy seams visible beneath the plates, chest star shining through the armor, sharp lineart, restrained cel shading, readable silhouette, plain pale gray background.
Illustrious negative:
humanoid, person, clothing, extra heads, extra legs, separate creatures, separate wings, cropped body, busy scenery, text, logo, watermark, blurry, photorealism.
*/
// Visuals: Star-Riven Maw, Carapace Form, black meteorite quadruped, six mandibles, white chest star, icy blue cracks, celestial predator, star maw
export const vaultglassCarapaceBodyForging: EnemyEntity = {
  name: 'Star-Riven Maw, Carapace Form',
  image,
  hitImage: { image: starRivenMawCarapaceFormHitImageAsset, scale: 1 },
  offensiveImage: { image: starRivenMawCarapaceFormOffensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    { name: 'Crystallized Form', techniques: [phaseShiftCrystal, crystalBarrier, resonantSpike] },
    { name: 'Energized Form', techniques: [phaseShiftEnergy, crystalSpikeBurst, energyDischarge] },
    {
      name: 'Enhanced Crystal Form',
      techniques: [phaseShiftCrystal, crystalBarrier, crystalBarrier],
    },
    {
      name: 'Enhanced Energy Form',
      techniques: [phaseShiftEnergy, energyDischarge, crystalSpikeBurst],
    },
    {
      name: 'Resonance Overload',
      techniques: [phaseShiftEnergy, energyDischarge, energyDischarge],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Crystallized Form',
    },
    {
      kind: 'single',
      stance: 'Energized Form',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const vaultglassCarapaceMeridianOpening: EnemyEntity = {
  name: 'Star-Riven Maw, Carapace Form',
  image,
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Crystallized Form',
      techniques: [phaseShiftCrystal, crystalBarrier, resonantSpike, crystallineRegeneration],
    },
    {
      name: 'Energized Form',
      techniques: [phaseShiftEnergy, crystalSpikeBurst, energyDischarge, phaseFracture],
    },
    {
      name: 'Enhanced Crystal Form',
      techniques: [phaseShiftCrystal, crystalBarrier, crystalBarrier, crystallineRegeneration],
    },
    {
      name: 'Enhanced Energy Form',
      techniques: [phaseShiftEnergy, energyDischarge, crystalSpikeBurst, phaseFracture],
    },
    {
      name: 'Resonance Overload',
      techniques: [phaseShiftEnergy, energyDischarge, energyDischarge, resonanceCascade],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Crystallized Form',
    },
    {
      kind: 'single',
      stance: 'Energized Form',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const vaultglassCarapaceQiCondensation: EnemyEntity = {
  name: 'Star-Riven Maw, Carapace Form',
  image,
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Crystallized Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        resonantSpike,
        crystallineRegeneration,
        resonantSpike,
      ],
    },
    {
      name: 'Energized Form',
      techniques: [
        phaseShiftEnergy,
        crystalSpikeBurst,
        energyDischarge,
        phaseFracture,
        crystalSpikeBurst,
      ],
    },
    {
      name: 'Enhanced Crystal Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        crystalBarrier,
        crystallineRegeneration,
        resonantSpike,
      ],
    },
    {
      name: 'Enhanced Energy Form',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        crystalSpikeBurst,
        phaseFracture,
        energyDischarge,
      ],
    },
    {
      name: 'Resonance Overload',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        energyDischarge,
        resonanceCascade,
        resonanceCascade,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Crystallized Form',
    },
    {
      kind: 'single',
      stance: 'Energized Form',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const vaultglassCarapaceCoreFormation: EnemyEntity = {
  name: 'Star-Riven Maw, Carapace Form',
  image,
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Crystallized Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        resonantSpike,
        crystallineRegeneration,
        resonantSpike,
        crystalBarrier,
      ],
    },
    {
      name: 'Energized Form',
      techniques: [
        phaseShiftEnergy,
        crystalSpikeBurst,
        energyDischarge,
        phaseFracture,
        crystalSpikeBurst,
        phaseFracture,
      ],
    },
    {
      name: 'Enhanced Crystal Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        crystalBarrier,
        crystallineRegeneration,
        resonantSpike,
        crystallineRegeneration,
      ],
    },
    {
      name: 'Enhanced Energy Form',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        crystalSpikeBurst,
        phaseFracture,
        energyDischarge,
        resonanceCascade,
      ],
    },
    {
      name: 'Resonance Overload',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        energyDischarge,
        resonanceCascade,
        resonanceCascade,
        phaseFracture,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Crystallized Form',
    },
    {
      kind: 'single',
      stance: 'Energized Form',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

const vaultglassCarapacePillarCreation: EnemyEntity = {
  name: 'Star-Riven Maw, Carapace Form',
  image,
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Crystallized Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        resonantSpike,
        crystallineRegeneration,
        resonantSpike,
        crystalBarrier,
        crystallineRegeneration,
      ],
    },
    {
      name: 'Energized Form',
      techniques: [
        phaseShiftEnergy,
        crystalSpikeBurst,
        energyDischarge,
        phaseFracture,
        crystalSpikeBurst,
        phaseFracture,
        resonanceCascade,
      ],
    },
    {
      name: 'Enhanced Crystal Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        crystalBarrier,
        crystallineRegeneration,
        resonantSpike,
        crystallineRegeneration,
        resonantSpike,
      ],
    },
    {
      name: 'Enhanced Energy Form',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        crystalSpikeBurst,
        phaseFracture,
        energyDischarge,
        resonanceCascade,
        energyDischarge,
      ],
    },
    {
      name: 'Resonance Overload',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        energyDischarge,
        resonanceCascade,
        resonanceCascade,
        phaseFracture,
        energyDischarge,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Crystallized Form',
    },
    {
      kind: 'single',
      stance: 'Energized Form',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
  ],
  hideFromCompendium: true,
  drops: [],
};

export const vaultglassCarapaceByRealm = {
  bodyForging: vaultglassCarapaceBodyForging,
  meridianOpening: vaultglassCarapaceMeridianOpening,
  qiCondensation: vaultglassCarapaceQiCondensation,
  coreFormation: vaultglassCarapaceCoreFormation,
  pillarCreation: vaultglassCarapacePillarCreation,
};
