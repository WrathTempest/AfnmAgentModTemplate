import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Dual State Duality + Three-Headed Dragon (per-stack hits).
// Concept: A brighter Shujing. The same Crystallized / Energized phase
// loop, but during Energized Phase the resonance refracts into a
// multi-hit Prismatic Cascade. One hit per Crystal Resonance stack.
// Where Resonant lands a single flat vulnerability and Fracture stores
// a detonation, the Prismatic just keeps spraying more hits the longer
// it stays in Energized Phase.
// Counterplay: barrier hard before Cascade rounds; deny resonance stacks
// by killing through the Crystal Phase fast; reduce hit count via
// damage-per-hit reduction.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import crystalPhaseIcon from '../../../assets/monster/techniques/block2.png';
import energyPhaseIcon from '../../../assets/monster/techniques/buff9.png';
import resonanceIcon from '../../../assets/monster/techniques/buff3.png';
import crystalSpikeIcon from '../../../assets/monster/techniques/attack7.png';
import crystalBarrierIcon from '../../../assets/monster/techniques/block3.png';
import energyBlastIcon from '../../../assets/monster/techniques/attackBig3.png';
import resonanceDischargeIcon from '../../../assets/monster/techniques/attackBig2.png';
import phaseFractureIcon from '../../../assets/monster/techniques/buff5.png';
import crystallineRepairIcon from '../../../assets/monster/techniques/buff1.png';
import { vividScale } from '../../items/material/scale';
import { vividBone } from '../../items/material/bone';
import { prismaticCrystalCore } from '../../items/material/prismaticCrystalCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

import image from '../../../assets/monster/prismaticShujing.png';
import defensiveImage from '../../../assets/monster/prismaticShujing-defensive.png';
import aggressiveImage from '../../../assets/monster/prismaticShujing-aggressive.png';
import hitImage from '../../../assets/monster/prismaticShujing-hit.png';

const crystallizedPhase: Buff = {
  name: 'Crystallized Phase',
  icon: crystalPhaseIcon,
  canStack: false,
  stats: {
    dr: { value: 100, stat: undefined },
    weakness: { value: 30, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const energizedPhase: Buff = {
  name: 'Energized Phase',
  icon: energyPhaseIcon,
  canStack: false,
  stats: {
    power: { value: 0.6, stat: 'power' },
    vulnerability: { value: 60, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const crystalResonance: Buff = {
  name: 'Crystal Resonance',
  icon: resonanceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.01,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 2, stat: 'power' },
    },
  },
  stacks: 1,
};

const phaseShiftCrystal: Technique = {
  name: 'Phase Shift: Crystal',
  icon: crystalPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystallizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 2, stat: undefined } },
  ],
};

const phaseShiftEnergy: Technique = {
  name: 'Phase Shift: Energy',
  icon: energyPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: energizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 2, stat: undefined } },
  ],
};

const crystallineRegeneration: Technique = {
  name: 'Crystalline Regeneration',
  icon: crystallineRepairIcon,
  type: 'none',
  effects: [{ kind: 'heal', amount: { value: 0.8, stat: 'power' } }],
};

const crystalBarrier: Technique = {
  name: 'Crystal Barrier',
  icon: crystalBarrierIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 2.0, stat: 'power' } }],
};

const crystallineAccumulation: Technique = {
  name: 'Prismatic Accumulation',
  icon: resonanceIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 3, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.0, stat: 'power' } },
  ],
};

const resonantSpike: Technique = {
  name: 'Prismatic Spike',
  icon: crystalSpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const energyDischarge: Technique = {
  name: 'Energy Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

const overloadedDischarge: Technique = {
  name: 'Overloaded Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

// Prismatic Fractured: small per-stack vulnerability buildup applied by Refracted Burst.
const phaseFracturedSlim: Buff = {
  name: 'Prismatic Fractured',
  icon: phaseFractureIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

// Prismatic signature: hits scale with Resonance stack count.
const prismaticCascade: Technique = {
  name: 'Prismatic Cascade',
  icon: resonanceDischargeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.05, stat: 'power' },
      hits: { value: 1, stat: undefined, scaling: crystalResonance.name },
    },
  ],
};

// Prismatic signature: per-stack damage burst that also marks the player.
const refractedBurst: Technique = {
  name: 'Refracted Burst',
  icon: resonanceDischargeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.03, stat: 'power', scaling: crystalResonance.name } },
    { kind: 'buffTarget', buff: phaseFracturedSlim, amount: { value: 1, stat: undefined } },
  ],
};

export const prismaticShujing: EnemyEntity = {
  name: 'Prismatic Shujing',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.8,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong+++',
  stances: [
    {
      name: 'Prismatic Crystal Form',
      techniques: [
        phaseShiftCrystal,
        crystalBarrier,
        crystallineRegeneration,
        crystallineAccumulation,
        crystalBarrier,
        resonantSpike,
        crystallineRegeneration,
        crystallineAccumulation,
      ],
    },
    {
      name: 'Prismatic Energy Form',
      techniques: [
        phaseShiftEnergy,
        prismaticCascade,
        resonantSpike,
        energyDischarge,
        refractedBurst,
        prismaticCascade,
        energyDischarge,
        refractedBurst,
      ],
    },
    {
      name: 'Prismatic Overload',
      techniques: [
        phaseShiftEnergy,
        prismaticCascade,
        refractedBurst,
        overloadedDischarge,
        prismaticCascade,
        refractedBurst,
        energyDischarge,
        overloadedDischarge,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Prismatic Crystal Form' },
    { kind: 'single', stance: 'Prismatic Energy Form' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 12 || hp < maxhp * 0.25`,
      stance: 'Prismatic Overload',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividScale, amount: 3, chance: 1 },
    { item: vividBone, amount: 3, chance: 1 },
    { item: prismaticCrystalCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
