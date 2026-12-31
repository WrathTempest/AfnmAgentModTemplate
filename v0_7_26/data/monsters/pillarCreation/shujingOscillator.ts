import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import crystalPhaseIcon from '../../../assets/monster/techniques/block2.png';
import energyPhaseIcon from '../../../assets/monster/techniques/buff9.png';
import resonanceIcon from '../../../assets/monster/techniques/buff3.png';
import crystalSpikeIcon from '../../../assets/monster/techniques/attack7.png';
import crystalBarrierIcon from '../../../assets/monster/techniques/block3.png';
import energyBlastIcon from '../../../assets/monster/techniques/attackBig3.png';
import resonanceDischargeIcon from '../../../assets/monster/techniques/attackBig2.png';
import phaseFractureIcon from '../../../assets/monster/techniques/buff5.png';
import crystallineRepairIcon from '../../../assets/monster/techniques/buff1.png';
import { flag } from '../../../util/flag';
import { spiritCoreMap } from '../../items/material/spiritCore';

import image from '../../../assets/monster/shujingOscillator.png';
import defensiveImage from '../../../assets/monster/shujingOscillator-defensive.png';
import aggressiveImage from '../../../assets/monster/shujingOscillator-aggressive.png';
import hitImage from '../../../assets/monster/shujingOscillator-hit.png';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { resonantCrystalFragment } from '../../items/material/resonantCrystalFragment';

// Main buffs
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

// Techniques for Crystallized Phase
const phaseShiftCrystal: Technique = {
  name: 'Phase Shift: Crystal',
  icon: crystalPhaseIcon,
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
  icon: crystallineRepairIcon,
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
  icon: crystalBarrierIcon,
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
  icon: crystalSpikeIcon,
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

// Techniques for Energized Phase
const phaseShiftEnergy: Technique = {
  name: 'Phase Shift: Energy',
  icon: energyPhaseIcon,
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
  icon: crystalSpikeIcon,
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
  icon: energyBlastIcon,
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
  icon: phaseFractureIcon,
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
  icon: resonanceDischargeIcon,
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

// The boss entity
export const shujingOscillator: EnemyEntity = {
  name: 'Shujing Oscillator',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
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
  puppetStances: {
    lifeFlourishing: [
      {
        name: 'Crystallized Form',
        techniques: [
          phaseShiftCrystal,
          crystalBarrier,
          resonantSpike,
          crystallineRegeneration,
          resonantSpike,
          crystalBarrier,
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
          energyDischarge,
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
          crystalBarrier,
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
          energyDischarge,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Crystallized Form',
        techniques: [
          phaseShiftCrystal,
          crystalBarrier,
          resonantSpike,
          crystallineRegeneration,
          resonantSpike,
          crystalBarrier,
          crystalBarrier,
          crystallineRegeneration,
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
          energyDischarge,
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
          resonanceCascade,
          energyDischarge,
          crystalSpikeBurst,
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
          resonanceCascade,
          energyDischarge,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Crystallized Form',
        techniques: [
          phaseShiftCrystal,
          crystalBarrier,
          resonantSpike,
          crystallineRegeneration,
          resonantSpike,
          crystalBarrier,
          crystalBarrier,
          crystallineRegeneration,
          resonantSpike,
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
          energyDischarge,
          phaseFracture,
          crystalSpikeBurst,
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
          crystalBarrier,
          crystallineRegeneration,
          resonantSpike,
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
          phaseFracture,
          energyDischarge,
          resonanceCascade,
          phaseFracture,
          energyDischarge,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Crystallized Form',
        techniques: [
          phaseShiftCrystal,
          crystalBarrier,
          resonantSpike,
          crystallineRegeneration,
          resonantSpike,
          crystalBarrier,
          crystalBarrier,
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
          energyDischarge,
          phaseFracture,
          crystalSpikeBurst,
          resonanceCascade,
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
          crystalBarrier,
          crystallineRegeneration,
          resonantSpike,
          crystalBarrier,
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
          crystalSpikeBurst,
          phaseFracture,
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
          resonanceCascade,
          phaseFracture,
          energyDischarge,
          energyDischarge,
        ],
      },
    ],
  },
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
      condition: `${flag(crystalResonance.name)} >= 10`,
      stance: 'Enhanced Crystal Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 && hp < maxhp * 0.7`,
      stance: 'Enhanced Energy Form',
    },
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 20 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: resonantCrystalFragment,
      chance: 1,
      amount: 1,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 3,
    },
  ],
};

export const shujingOscillatorEmperor: EnemyEntity = {
  ...shujingOscillator,
  name: shujingOscillator.name + ' Emperor',
  imageScale: 2.2,
  statMultipliers: {
    power: 2,
    hp: 2,
  },
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      amount: 2,
    },
    {
      item: resonantCrystalFragment,
      chance: 1,
      amount: 2,
    },
    {
      item: pillarFragment,
      chance: 1,
      amount: 5,
    },
  ],
};
