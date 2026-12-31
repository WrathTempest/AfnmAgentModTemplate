import breathIcon from '../../../assets/techniques/breath/BreathofPower.png';
import steadyingBreathIcon from '../../../assets/techniques/breath/SteadyingBreath.png';
import breathOfPowerIcon from '../../../assets/techniques/breath/BreathofPower.png';
import breathMasteryIcon from '../../../assets/techniques/breath/BreathMastery.png';
import tidalBreathIcon from '../../../assets/techniques/breath/TidalBreath.png';
import icon from '../../../assets/item/life_essence/BreathEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { techniqueCompleteTrigger, techniqueStartTrigger } from '../../../util/triggerKeys';

const tidalBreathName = 'Tidal Breath';

const exhaleTrigger = 'exhaleTrigger';

// Core breath resource - constantly builds up and is consumed by attacking
export const inhalation: Buff = {
  name: 'Inhalation',
  icon: breathIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 0.2,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  tooltip:
    'Before each technique gain a stack. Consumed after dealing damage or at the end of the round.',
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: { value: 1, stat: undefined },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'negate',
          triggerKey: exhaleTrigger,
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

export const theFirstBreath: Buff = {
  name: 'The First Breath',
  icon: breathIcon,
  canStack: false,
  stacks: 1,
  stats: {},
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: inhalation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

// === TIER 3 BUFFS & TECHNIQUES ===

// Defensive utility - grant DR scaling with current Inhalation
export const steadyingBreath: Technique = {
  name: 'Steadying Breath',
  icon: steadyingBreathIcon,
  type: 'none',
  noneType: 'Breath',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Steady Stance',
        icon: steadyingBreathIcon,
        canStack: true,
        stats: {
          dr: {
            value: 5,
            stat: undefined,
            scaling: inhalation.name,
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// Breath of Power - grants additional healing and barrier
export const breathOfPower: Buff = {
  name: 'Breath of Power',
  icon: breathOfPowerIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'When you heal or gain barrier, gain an additional {heal.amount} healing/barrier. At the end of each round lose a stack.',
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'use.heal',
      effects: [
        {
          kind: 'heal',
          amount: {
            value: 1,
            stat: 'power',
          },
        },
      ],
    },
    {
      trigger: 'use.barrier',
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1,
            stat: 'power',
          },
        },
      ],
    },
  ],
};

// Setup technique to grant Breath of Power
export const gatheringPower: Technique = {
  name: 'Breath of Power',
  icon: breathOfPowerIcon,
  type: 'none',
  noneType: 'Breath',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: breathOfPower,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

// === TIER 5 BUFFS & TECHNIQUES ===

// Breath Mastery - crit chance scaling with Inhalation
export const breathMastery: Buff = {
  name: 'Breath Mastery',
  icon: breathMasteryIcon,
  canStack: false,
  stacks: 1,
  stats: {
    critchance: {
      value: 3,
      stat: undefined,
      scaling: inhalation.name,
    },
  },
  triggeredBuffEffects: [],
};

// === TIER 7 BUFFS ===

export const exhalation: Buff = {
  name: 'Exhalation',
  icon: tidalBreathIcon,
  canStack: true,
  stacks: 1,
  stats: {
    power: {
      value: 1,
      stat: 'power',
    },
  },
  tooltip: 'After each technique lose a stack.',
  initialState: { activeThisTechnique: '0' },
  // Exhalation can be granted after a technique has already started. Track
  // whether it was present at technique start so it survives its creation turn.
  triggeredBuffEffects: [
    {
      trigger: techniqueStartTrigger,
      effects: [
        { kind: 'setState', key: 'activeThisTechnique', value: { value: 1, stat: undefined } },
      ],
    },
    {
      trigger: techniqueCompleteTrigger,
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
          condition: { kind: 'condition', condition: 'activeThisTechnique > 0' },
        },
      ],
    },
  ],
};

export const tidalBreath: Buff = {
  name: tidalBreathName,
  icon: tidalBreathIcon,
  canStack: false,
  stacks: 1,
  stats: {},
  tooltip:
    'When your <name>Inhalation</name> is consumed by an attack, gain {buffSelf.amount} of {buffSelf.buff}.',
  triggeredBuffEffects: [
    {
      trigger: exhaleTrigger,
      effects: [
        {
          kind: 'buffSelf',
          buff: exhalation,
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// Breath Essence Item Definition
export const breathEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Breath Essence',
  description: 'The primordial breath separating living from dead.',
  icon: icon,
  color: '#53c2fa',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [theFirstBreath],
      techniques: [],
    },
    {
      level: 2,
      buffs: [],
      techniques: [steadyingBreath],
    },
    {
      level: 3,
      buffs: [breathMastery],
      techniques: [gatheringPower],
    },
    {
      level: 4,
      buffs: [tidalBreath],
      techniques: [],
    },
  ],
};
