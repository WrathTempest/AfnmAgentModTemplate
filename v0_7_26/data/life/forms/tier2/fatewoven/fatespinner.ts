import { fateVfx } from '../../../../vfx/techniques/fate';
import { fateThreadState } from '../../../../vfx/states/combatStates';
import { LifeForm } from '../../../../../types/life';
import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';

import { fatewoven, prophecyTrigger } from '../../tier1/fatewoven';

import image from '../../../../../assets/life/fatespinner.png';
import hitImage from '../../../../../assets/life/fatespinner-hit.png';
import aggressiveImage from '../../../../../assets/life/fatespinner-aggressive.png';
import defensiveImage from '../../../../../assets/life/fatespinner-defensive.png';

import fateThreadIcon from '../../../../../assets/techniques/omen/FateThread.png';
import weakeningThreadIcon from '../../../../../assets/techniques/omen/WeakeningThread.png';
import frayedIcon from '../../../../../assets/techniques/omen/Frayed.png'; // TODO: replace with custom Frayed icon
import tightenGripIcon from '../../../../../assets/techniques/omen/TightenGrip.png'; // TODO: replace with custom TightenGrip icon
import wovenShieldIcon from '../../../../../assets/techniques/omen/WovenShield.png';
import rendingThreadIcon from '../../../../../assets/techniques/omen/RendingThread.png';
import unraveledIcon from '../../../../../assets/techniques/omen/Unraveled.png'; // TODO: replace with custom Unraveled icon
import { pulseEssence } from '../../../essence/pulseEssence';
import { devotionEssence } from '../../../essence/devotionEssence';

// Thread type - separate from Prophecy so modifyBuffGroup can target just threads
export const fateThreadType = 'Thread';

// Fate Thread - Persistent damage amplifier
// NOT a Prophecy - it REACTS to prophecy triggers without being one itself
// No negate (persists), no triggerKey (doesn't chain)
export const fateThread: Buff = {
  vfxState: fateThreadState,
  vfx: [fateVfx],
  name: 'Fate Thread',
  icon: fateThreadIcon,
  canStack: true,
  buffType: fateThreadType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, take {damageSelf.amount} damage. Lasts <num>3</num> rounds (can be extended up to <num>9</num> rounds).',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'setState',
      key: 'livedFor',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'livedFor + 1',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: 'livedFor > 9',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.5, stat: 'power' },
        },
      ],
    },
  ],
};

// Weakness debuff applied by Weakening Thread
const frayed: Buff = {
  name: 'Frayed',
  icon: frayedIcon,
  canStack: true,
  stacks: 1,
  stats: {
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [],
};

// Weakening Thread - Applies weakness when prophecies trigger
export const weakeningThread: Buff = {
  name: 'Weakening Thread',
  icon: weakeningThreadIcon,
  canStack: true,
  buffType: fateThreadType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain <name>Frayed</name>. Lasts <num>3</num> rounds (can be extended up to <num>9</num> rounds).',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'setState',
      key: 'livedFor',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'livedFor + 1',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: 'livedFor > 9',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: frayed,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Vulnerability debuff applied by Rending Thread
const unraveled: Buff = {
  name: 'Unraveled',
  icon: unraveledIcon,
  canStack: true,
  stacks: 2,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [],
};

// Rending Thread - Applies vulnerability when prophecies trigger
export const rendingThread: Buff = {
  name: 'Rending Thread',
  icon: rendingThreadIcon,
  canStack: true,
  buffType: fateThreadType,
  stacks: 3,
  allowMultipleInstances: true,
  stats: undefined,
  tooltip:
    'When a <name>Prophecy</name> triggers, gain <name>Unraveled</name>. Lasts <num>3</num> rounds (can be extended up to <num>9</num> rounds).',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'setState',
      key: 'livedFor',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'livedFor + 1',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'condition',
        condition: 'livedFor > 9',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: prophecyTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: unraveled,
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// Tangled Fate - Passive that rewards thread diversity
export const tangledFate: Buff = {
  name: 'Tangled Fate',
  icon: image,
  canStack: false,
  stacks: 1,
  statsTooltip: `<name>Power</name>: <num>3%</num> per active <name>Thread</name> on the enemy.`,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      eqn: 'target.instances_Thread',
    },
  },
};

// === TECHNIQUES ===

// 1. Spin Thread - Pure setup, apply Fate Threads
export const spinThread: Technique = {
  name: 'Spin Thread',
  icon: fateThreadIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: 'Inflict <num>2</num> <name>Fate Thread</name>.',
  effects: [
    {
      kind: 'buffTarget',
      buff: fateThread,
      amount: { value: fateThread.stacks, stat: undefined },
    },
    {
      kind: 'buffTarget',
      buff: fateThread,
      amount: { value: fateThread.stacks, stat: undefined },
    },
  ],
};

// 2. Tighten Grip - Extend existing threads (maintenance, not creation)
export const tightenGrip: Technique = {
  name: 'Tighten Grip',
  icon: tightenGripIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: `Increase the remaining duration of all <name>Threads</name> on the target by <num>1</num>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'modifyBuffGroup',
      onTarget: true,
      group: fateThreadType,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// 3. Weave Weakening Thread - Apply weakness threads
export const weaveWeakening: Technique = {
  name: 'Weave Weakening Thread',
  icon: weakeningThreadIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffTarget',
      buff: weakeningThread,
      amount: { value: weakeningThread.stacks, stat: undefined },
    },
  ],
};

// 4. Woven Shield - Defense + setup
export const wovenShield: Technique = {
  name: 'Woven Shield',
  icon: wovenShieldIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  tooltip: 'Gain {barrier.amount} barrier. Inflict <name>Fate Thread</name>.',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: fateThread,
      amount: { value: fateThread.stacks, stat: undefined },
    },
  ],
};

// 5. Weave Rending Thread - Apply vulnerability threads
export const weaveRending: Technique = {
  name: 'Weave Rending Thread',
  icon: rendingThreadIcon,
  type: 'none',
  noneType: 'Omen',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'buffTarget',
      buff: rendingThread,
      amount: { value: rendingThread.stacks, stat: undefined },
    },
  ],
};

export const fatespinner: LifeForm = {
  role: 'Fatespinner',
  species: 'Spinsi',
  image,
  hitImage: { image: hitImage },
  aggressiveImage: { image: aggressiveImage },
  defensiveImage: { image: defensiveImage },
  realm: 'qiCondensation',
  buffs: [tangledFate],
  techniques: [spinThread, tightenGrip, weaveWeakening, wovenShield, weaveRending],
  parentSpecies: fatewoven.species,
  unlockCost: [
    {
      essence: pulseEssence.name,
      amount: 18,
    },
    {
      essence: devotionEssence.name,
      amount: 9,
    },
  ],
};
