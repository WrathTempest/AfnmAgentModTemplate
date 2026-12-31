import joyousHeartIcon from '../../../assets/techniques/elation/JoyousHeart.png';

import ecstaticRushIcon from '../../../assets/techniques/elation/EcstaticRush.png';

import sharedJoyIcon from '../../../assets/techniques/elation/SharedJoy.png';

import transcendentJoyIcon from '../../../assets/techniques/elation/OverwhelmingAnticipation.png';

// Placeholder art: reuses JoyousHeart.png until dedicated Rapture art exists.
import raptureIcon from '../../../assets/techniques/elation/Rapture.png';

import icon from '../../../assets/item/life_essence/ElationEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';

export const joyousHeart: Buff = {
  name: 'Joyous Heart',
  icon: joyousHeartIcon,
  canStack: true,
  stacks: 1,
  stats: {
    critmultiplier: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  tooltip: 'Gain a stack when you deal critical damage.',
  triggeredBuffEffects: [
    {
      trigger: 'critDamage',
      effects: [
        {
          kind: 'add',
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

// === TIER 1 TECHNIQUES ===

const ecstaticRush: Technique = {
  name: 'Ecstatic Rush',
  icon: ecstaticRushIcon,
  type: 'none',
  noneType: 'Elation',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Ecstatic Rush',
        icon: ecstaticRushIcon,
        canStack: true,
        stats: {
          critchance: {
            value: -20,
            stat: undefined,
          },
          overcrit: {
            value: 75,
            stat: undefined,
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

// === TIER 2 TECHNIQUES ===
const sharedJoy: Technique = {
  name: 'Shared Joy',
  icon: sharedJoyIcon,
  type: 'none',
  noneType: 'Elation',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shared Joy',
        icon: sharedJoyIcon,
        canStack: true,
        stats: {
          critchance: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
        tooltip: 'Lose a stack each time you have a critical effect.',
        triggeredBuffEffects: [
          {
            trigger: 'critHeal',
            effects: [
              {
                kind: 'add',
                amount: { value: -1, stat: undefined },
              },
            ],
          },
          {
            trigger: 'critDamage',
            effects: [
              {
                kind: 'add',
                amount: { value: -1, stat: undefined },
              },
            ],
          },
          {
            trigger: 'critBarrier',
            effects: [
              {
                kind: 'add',
                amount: { value: -1, stat: undefined },
              },
            ],
          },
        ],
      },
      amount: {
        value: 5,
        stat: undefined,
      },
      targeting: 'all',
    },
  ],
};

// === TIER 3 BUFFS ===

// Mastery passive - crit multiplier scales with Elation stacks (crits become devastating)
export const transcendentJoy: Buff = {
  name: 'Overwhelming Anticipation',
  icon: transcendentJoyIcon,
  canStack: true,
  stacks: 1,
  stats: {
    critchance: {
      value: 3,
      stat: undefined,
      eqn: 'counter',
    },
  },
  initialState: {
    counter: '0',
    criticalThisTechnique: '0',
  },
  stateTooltip: 'Attacks without a critical hit: <num>{counter}</num>',
  statsTooltip:
    'Each time you attack without landing a critical hit, gain <num>3%</num> increased critical chance. Resets on a critical hit.',
  triggeredBuffEffects: [
    {
      trigger: 'technique.start',
      effects: [
        {
          kind: 'setState',
          key: 'criticalThisTechnique',
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'setState',
          key: 'counter',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'counter + 1',
          },
        },
      ],
    },
    {
      trigger: 'critDamage',
      effects: [
        {
          kind: 'setState',
          key: 'counter',
          value: {
            value: 0,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'criticalThisTechnique',
          value: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'technique.complete',
      effects: [
        {
          kind: 'setState',
          key: 'counter',
          value: {
            value: 0,
            stat: undefined,
          },
          condition: { kind: 'condition', condition: 'criticalThisTechnique > 0' },
        },
        {
          kind: 'setState',
          key: 'criticalThisTechnique',
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

// === TIER 4 BUFFS ===

// Apex passive - each critical hit snowballs your damage for the rest of the round
export const rapture: Buff = {
  name: 'Rapture',
  icon: raptureIcon,
  canStack: false,
  stacks: 1,
  stats: {
    damageBoost: {
      value: 9,
      stat: undefined,
      eqn: 'counter',
    },
  },
  initialState: {
    counter: '0',
  },
  stateTooltip: 'Critical hits this round: <num>{counter}</num>',
  statsTooltip:
    "Damage Boost: <num>+9%</num> for each time you've dealt critical damage this round.",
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
      trigger: 'critDamage',
      effects: [
        {
          kind: 'setState',
          key: 'counter',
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

// Elation Essence Item Definition
export const elationEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Elation Essence',
  description: 'The soaring feeling of joy that sharpens into ecstasy.',
  icon: icon,
  color: '#ffd000',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [joyousHeart],
      techniques: [ecstaticRush],
    },
    {
      level: 2,
      buffs: [],
      techniques: [sharedJoy],
    },
    {
      level: 3,
      buffs: [transcendentJoy],
      techniques: [],
    },
    {
      level: 4,
      buffs: [rapture],
      techniques: [],
    },
  ],
};
