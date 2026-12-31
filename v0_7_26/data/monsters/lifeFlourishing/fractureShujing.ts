import { lifeFragment } from '../../items/treasure/lifeFragment';
import { fractureUltimateVfx } from '../../vfx/signatures/gapProfiles';
import { crystalResonanceState } from '../../vfx/states/combatStates';
// Archetype: Dual State Duality + Hourglass detonation.
// Concept: The eldest Shujing. The same Crystal / Energy phase loop, but
// every shift stacks Crystal Resonance harder, and at 10 stacks it arms
// Fracture Shattering: a self-buff that detonates on the next Resonance
// Fracture: Ultimate for catastrophic damage and a stacking Fractured
// debuff on the player. Where Resonant lands a single flat debuff and
// Prismatic sprays multi-hits, the Fracture stores the whole fight into
// one shattering finisher.
// Counterplay: do not let the Ultimate land at high Resonance. Either
// kill before 10 stacks, or barrier maximally on the round Shattering
// arms (one stance before the Ultimate fires).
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
import phaseFractureIcon from '../../../assets/monster/techniques/buff5.png';
import crystallineRepairIcon from '../../../assets/monster/techniques/buff1.png';
import shatteringIcon from '../../../assets/monster/techniques/attackBig.png';
import { vividScale } from '../../items/material/scale';
import { vividBone } from '../../items/material/bone';
import { fractureResonanceCore } from '../../items/material/fractureResonanceCore';
import { spiritCoreMap } from '../../items/material/spiritCore';

import image from '../../../assets/monster/fractureShujing.png';
import defensiveImage from '../../../assets/monster/fractureShujing-defensive.png';
import aggressiveImage from '../../../assets/monster/fractureShujing-aggressive.png';
import hitImage from '../../../assets/monster/fractureShujing-hit.png';

const crystallizedPhase: Buff = {
  name: 'Crystallized Phase',
  icon: crystalPhaseIcon,
  canStack: false,
  stats: {
    dr: { value: 100, stat: undefined },
    weakness: { value: 40, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const energizedPhase: Buff = {
  name: 'Energized Phase',
  icon: energyPhaseIcon,
  canStack: false,
  stats: {
    power: { value: 0.75, stat: 'power' },
    vulnerability: { value: 70, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
  stacks: 1,
};

const crystalResonance: Buff = {
  vfxState: crystalResonanceState,
  name: 'Crystal Resonance',
  icon: resonanceIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.02,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1.0, stat: 'power' },
    },
  },
  stacks: 1,
};

// THING for Fracture: stacking player debuff applied each fracture beat.
const fractured: Buff = {
  name: 'Fractured',
  icon: phaseFractureIcon,
  canStack: true,
  stats: {
    weakness: { value: 10, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 10, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

const phaseShiftCrystal: Technique = {
  name: 'Phase Shift: Crystal',
  icon: crystalPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystallizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 3, stat: undefined } },
  ],
};

const phaseShiftEnergy: Technique = {
  name: 'Phase Shift: Energy',
  icon: energyPhaseIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: energizedPhase, amount: { value: 1, stat: undefined } },
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 3, stat: undefined } },
  ],
};

const crystallineRegeneration: Technique = {
  name: 'Crystalline Regeneration',
  icon: crystallineRepairIcon,
  type: 'none',
  effects: [{ kind: 'heal', amount: { value: 1.0, stat: 'power' } }],
};

const crystalBarrier: Technique = {
  name: 'Crystal Barrier',
  icon: crystalBarrierIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 2.5, stat: 'power' } }],
};

const crystallineAccumulation: Technique = {
  name: 'Deep Accumulation',
  icon: resonanceIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: crystalResonance, amount: { value: 4, stat: undefined } },
    { kind: 'barrier', amount: { value: 1.2, stat: 'power' } },
  ],
};

const resonantSpike: Technique = {
  name: 'Fracture Spike',
  icon: crystalSpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' } }],
};

const energyDischarge: Technique = {
  name: 'Fracture Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' } }],
};

const overloadedDischarge: Technique = {
  name: 'Overloaded Fracture Discharge',
  icon: energyBlastIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 4.0, stat: 'power' } }],
};

// Fracture signature: applies stacking weakness+vulnerability to the player.
const fractureCollapse: Technique = {
  name: 'Fracture Collapse',
  icon: phaseFractureIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 2.0, stat: 'power' } },
    { kind: 'buffTarget', buff: fractured, amount: { value: 1, stat: undefined } },
  ],
};

// Fracture signature payoff: consume all Resonance for a massive scaling hit.
const resonanceFractureUltimate: Technique = {
  vfx: [fractureUltimateVfx],
  name: 'Resonance Fracture: Ultimate',
  icon: shatteringIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.7, stat: 'power', scaling: crystalResonance.name } },
    {
      kind: 'consumeSelf',
      buff: crystalResonance,
      amount: { value: 1, stat: undefined, scaling: crystalResonance.name },
    },
    { kind: 'buffTarget', buff: fractured, amount: { value: 1, stat: undefined } },
  ],
};

export const fractureShujing: EnemyEntity = {
  name: 'Fracture Shujing',
  image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  stances: [
    {
      name: 'Fracture Crystal Form',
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
      name: 'Fracture Energy Form',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        energyDischarge,
        resonantSpike,
        energyDischarge,
        fractureCollapse,
        resonantSpike,
        energyDischarge,
      ],
    },
    {
      name: 'Fracture Overload',
      techniques: [
        phaseShiftEnergy,
        energyDischarge,
        energyDischarge,
        overloadedDischarge,
        energyDischarge,
        energyDischarge,
        overloadedDischarge,
        resonanceFractureUltimate,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Fracture Crystal Form' },
    { kind: 'single', stance: 'Fracture Energy Form' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crystalResonance.name)} >= 12 || hp < maxhp * 0.2`,
      stance: 'Fracture Overload',
      repeatable: true,
    },
  ],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividScale, amount: 4, chance: 1 },
    { item: vividBone, amount: 4, chance: 1 },
    { item: fractureResonanceCore, amount: 1, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
