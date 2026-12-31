import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Dual State Duality + Stack Threshold.
// Concept: The lesser Shujing. Alternates between Crystallized Phase
// (100% DR for one round, but weakened) and Energized Phase (powered up
// but vulnerable). Each phase shift stacks Crystal Resonance. At 10
// stacks, fractures the player with a one-shot persistent Vulnerability.
// Where Prismatic builds a multi-hit Cascade and Fracture detonates
// everything, the Resonant just plants a flat vulnerability and keeps
// the phase loop running.
// Counterplay: burst during Energized Phase windows; survive Crystallized
// Phase with build-up moves; race the threshold or accept the debuff and
// keep trading.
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
import { resonantCrystalCore } from '../../items/material/resonantCrystalCore';

import image from '../../../assets/monster/resonantShujing.png';
import defensiveImage from '../../../assets/monster/resonantShujing-defensive.png';
import aggressiveImage from '../../../assets/monster/resonantShujing-aggressive.png';
import hitImage from '../../../assets/monster/resonantShujing-hit.png';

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
    power: { value: 0.5, stat: 'power' },
    vulnerability: { value: 50, stat: undefined },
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
      max: { value: 1, stat: 'power' },
    },
  },
  stacks: 1,
};

// THING for Resonant: one-shot persistent vulnerability on the player.
const resonantVulnerability: Buff = {
  name: 'Resonant Vulnerability',
  icon: phaseFractureIcon,
  canStack: false,
  stats: {
    vulnerability: { value: 20, stat: undefined },
  },
  stacks: 1,
};

const phaseShiftCrystal: Technique = {
  name: 'Phase Shift: Crystal',
  icon: crystalPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystallizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 1, stat: undefined } },
  ],
};

const phaseShiftEnergy: Technique = {
  name: 'Phase Shift: Energy',
  icon: energyPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: energizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 1, stat: undefined } },
  ],
};

const crystallineRegeneration: Technique = {
  name: 'Crystalline Regeneration',
  icon: crystallineRepairIcon,
  type: 'none',
  effects: [{ kind: 'heal', amount: { value: 0.5, stat: 'power' } }],
};

const crystalBarrier: Technique = {
  name: 'Crystal Barrier',
  icon: crystalBarrierIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 1.2, stat: 'power' } }],
};

const crystallineAccumulation: Technique = {
  name: 'Crystalline Accumulation',
  icon: resonanceIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 2, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.0, stat: 'power' } },
  ],
};

const resonantSpike: Technique = {
  name: 'Resonant Spike',
  icon: crystalSpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.5, stat: 'power' } }],
};

const energyDischarge: Technique = {
  name: 'Energy Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const overloadedDischarge: Technique = {
  name: 'Overloaded Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

// Resonant signature: applies a flat persistent vulnerability to the player.
const resonanceFracture: Technique = {
  name: 'Resonance Fracture',
  icon: resonanceDischargeIcon,
  type: 'none',
  effects: [
    { kind: 'buffTarget', buff: resonantVulnerability, amount: { value: 1, stat: undefined } },
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
  ],
};

export const resonantShujing: EnemyEntity = {
  name: 'Resonant Shujing',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Crystallized Form',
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
      name: 'Energized Form',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        resonantSpike,
        energyDischarge,
        resonantSpike,
        energyDischarge,
        resonantSpike,
        energyDischarge,
      ],
    },
    {
      name: 'Resonance Overload',
      techniques: [
        phaseShiftEnergy,
        resonanceFracture,
        energyDischarge,
        overloadedDischarge,
        energyDischarge,
        resonanceFracture,
        overloadedDischarge,
        energyDischarge,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Crystallized Form' },
    { kind: 'single', stance: 'Energized Form' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 10 || hp < maxhp * 0.3`,
      stance: 'Resonance Overload',
      repeatable: true,
    },
  ],
  drops: [
    { item: resonantCrystalCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
