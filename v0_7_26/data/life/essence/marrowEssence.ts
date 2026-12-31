import fracturedSkeletonIcon from '../../../assets/techniques/marrow/FracturedSkeleton.png';
import boneDensityIcon from '../../../assets/techniques/marrow/BoneDensity.png';
import marrowSacrificeIcon from '../../../assets/techniques/marrow/MarrowSacrifice.png';
import skeletalReinforcementIcon from '../../../assets/techniques/marrow/SkeletalReinforcement.png';
import fortifiedMarrowIcon from '../../../assets/techniques/marrow/FortifiedMarrow.png';
import ossifiedCoreIcon from '../../../assets/techniques/marrow/OssifiedCore.png';
import adamantSkeletonIcon from '../../../assets/techniques/marrow/AdamantSkeleton.png';
import icon from '../../../assets/item/life_essence/MarrowEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

const boneDensityName = 'Bone Density';

// Collapse state - triggered when Bone Density reaches 0
export const fracturedSkeleton: Buff = {
  name: 'Fractured Skeleton',
  icon: fracturedSkeletonIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: {
      value: 50,
      stat: undefined,
    },
  },
  tooltip: 'Removed if you have at least <num>3</num> stacks of <name>Bone Density</name>.',
  condition: {
    kind: 'condition',
    condition: `${flag(boneDensityName)} < 3`,
  },
  removeOnConditionFailed: true,
  // The condition above is only checked when executeBuff runs on this buff.
  // Passive buffs with no effects of their own are never executed, so the
  // condition would otherwise never be re-evaluated. Hooking takeDamage lets
  // the no-op effect re-run the condition check on every hit, so the buff
  // clears itself the moment Bone Density climbs back above the threshold
  // (e.g. via Adamant Skeleton restoring a stack on the same hit).
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: { value: 0, stat: undefined },
        },
      ],
    },
  ],
};

// Core marrow resource - represents structural integrity, degrades when damaged
export const boneDensity: Buff = {
  name: boneDensityName,
  icon: boneDensityIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 9,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
    barrierMitigation: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip:
    'Lose <num>1</num> stack when you take damage to your health. If you have less than <num>3</num> stacks, gain <name>Fractured Skeleton</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'add',
          amount: { value: -1, stat: undefined },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'buff',
            buff: 'self',
            mode: 'less',
            count: 3,
          },
          buff: fracturedSkeleton,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

// Foundation technique - establish full bone density and gain protective barrier
export const calcification: Technique = {
  name: 'Calcification',
  icon: boneDensityIcon,
  type: 'none',
  noneType: 'Marrow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: boneDensity,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

// Emergency rebuild - sacrifice health to restore bone density
export const marrowSacrifice: Technique = {
  vfxPriority: 'featured',
  name: 'Marrow Sacrifice',
  icon: marrowSacrificeIcon,
  type: 'none',
  noneType: 'Marrow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.25,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: boneDensity,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

// === TIER 2 TECHNIQUES ===

// Reinforcement buff - gain Bone Density when gaining barrier
export const reinforcementBuff: Buff = {
  name: 'Skeletal Reinforcement',
  icon: skeletalReinforcementIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'The first <num>3</num> times each round you gain barrier, gain <num>1</num> stack of <name>Bone Density</name>. At the end of each round lose a stack.',
  initialState: {
    counter: '0',
  },
  stateTooltip: 'Triggered <num>{counter}</num> / <num>3</num> times this round.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'setState',
      key: 'counter',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.barrier',
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: 'counter < 3',
          },
          buff: boneDensity,
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'counter',
          condition: {
            kind: 'condition',
            condition: 'counter < 3',
          },
          value: {
            value: 1,
            stat: undefined,
            eqn: 'counter + 1',
          },
        },
      ],
    },
  ],
};

// Apply reinforcement buff - synergize barrier techniques with bone density
export const skeletalReinforcement: Technique = {
  name: 'Skeletal Reinforcement',
  icon: skeletalReinforcementIcon,
  type: 'none',
  noneType: 'Marrow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: reinforcementBuff,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Defensive barrier technique scaling with current bone density
export const fortifiedMarrow: Technique = {
  name: 'Fortified Marrow',
  icon: fortifiedMarrowIcon,
  type: 'none',
  noneType: 'Marrow',
  realm: 'lifeFlourishing',
  costs: [],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
        scaling: boneDensityName,
      },
    },
  ],
};

// === TIER 3 BUFFS & TECHNIQUES ===

// Mastery passive - rewards maintaining high bone density
export const ossifiedCore: Buff = {
  name: 'Ossified Core',
  icon: ossifiedCoreIcon,
  canStack: false,
  stacks: 1,
  stats: {
    protection: {
      value: 90,
      stat: undefined,
    },
    barrierMitigation: {
      value: 27,
      stat: undefined,
    },
  },
  tooltip: 'Only active if you have <num>9</num> stacks of <name>Bone Density</name>.',
  condition: {
    kind: 'buff',
    buff: boneDensity,
    count: 9,
    mode: 'equal',
  },
  triggeredBuffEffects: [],
};

// === TIER 4 BUFFS ===

// Apex passive - the first blow each round fails to crack the bone
export const adamantSkeleton: Buff = {
  name: 'Adamant Skeleton',
  icon: adamantSkeletonIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'The first time each round you take damage to your health, immediately regain <num>1</num> stack of <name>Bone Density</name>.',
  initialState: {
    counter: '0',
  },
  stateTooltip: 'Restored <num>{counter}</num> / <num>1</num> times this round.',
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'counter',
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: 'counter < 1',
          },
          buff: boneDensity,
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'setState',
          key: 'counter',
          condition: {
            kind: 'condition',
            condition: 'counter < 1',
          },
          value: {
            value: 1,
            stat: undefined,
            eqn: 'counter + 1',
          },
        },
      ],
    },
  ],
};

// Marrow Essence Item Definition
export const marrowEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Marrow Essence',
  description: 'The structure that houses life.',
  icon: icon,
  color: '#efe6c8',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [{ ...boneDensity, stacks: 3 }],
      techniques: [calcification, marrowSacrifice],
    },
    {
      level: 2,
      buffs: [{ ...boneDensity, stacks: 3 }],
      techniques: [skeletalReinforcement, fortifiedMarrow],
    },
    {
      level: 3,
      buffs: [ossifiedCore, { ...boneDensity, stacks: 3 }],
      techniques: [],
    },
    {
      level: 4,
      buffs: [adamantSkeleton],
      techniques: [],
    },
  ],
};
