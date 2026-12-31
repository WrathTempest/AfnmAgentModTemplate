import unblemishedIcon from '../../../assets/techniques/pride/Unblemished.png';

import ironComposureIcon from '../../../assets/techniques/pride/IronComposure.png';

import justifiedArroganceIcon from '../../../assets/techniques/pride/JustifiedArrogance.png';

import disregardTheWeakIcon from '../../../assets/techniques/pride/DisregardtheWeak.png';

// Placeholder art: reuses JustifiedArrogance.png until dedicated Insufferable art exists.
import insufferableIcon from '../../../assets/techniques/pride/Insufferable.png';

import icon from '../../../assets/item/life_essence/PrideEssence.png';

import { Buff } from '../../../types/buff';
import { LifeEssenceItem } from '../../../types/item';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

export const disregardTheWeak: Buff = {
  name: 'Disregard the Weak',
  icon: disregardTheWeakIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Damage under <num>20%</num> of your max health no longer breaks <name>Unblemished</name>.',
};

export const unblemished: Buff = {
  name: 'Unblemished',
  icon: unblemishedIcon,
  canStack: false,
  stacks: 1,
  statsTooltip:
    "<name>Damage Boost</name>: <num>+5%</num> for each round you haven't taken health damage from an attack (to a maximum of <num>100%</num>). Resets when you take health damage from an attack.",
  stats: {
    damageBoost: {
      value: 5,
      stat: undefined,
      eqn: 'count',
      max: {
        value: 100,
        stat: undefined,
      },
    },
  },
  initialState: {
    count: '0',
  },
  stateTooltip: 'Rounds without taking health damage from an attack: <num>{count}</num>',
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'count',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'count + 1',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeEnemyDamage',
      effects: [
        {
          kind: 'setState',
          condition: {
            kind: 'condition',
            condition: `${flag(disregardTheWeak.name)} ? damage >= 0.2 * maxhp : 1`,
          },
          key: 'count',
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
  ],
  iconBadgeValue: {
    value: 1,
    stat: undefined,
    eqn: 'count',
  },
};

// === TIER 1 TECHNIQUES ===

const ironComposureBuff: Buff = {
  name: 'Iron Composure',
  icon: ironComposureIcon,
  canStack: true,
  stacks: 1,
  stats: {},
  tooltip: 'Lose a stack to negate the next instance of health attack damage you would take.',
  damageInterceptorEffects: [
    {
      phase: 'postBarrier',
      damageModifier: {
        kind: 'multiply',
        value: 0,
      },
      effects: [
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

const ironComposure: Technique = {
  vfxPriority: 'featured',
  name: 'Iron Composure',
  icon: ironComposureIcon,
  type: 'none',
  noneType: 'Pride',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.3,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: ironComposureBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// === TIER 2 TECHNIQUES ===

export const justifiedArrogance: Technique = {
  name: 'Justified Arrogance',
  icon: justifiedArroganceIcon,
  type: 'none',
  noneType: 'Pride',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Justified Arrogance',
        icon: justifiedArroganceIcon,
        canStack: true,
        stats: {
          damageBoost: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
          critchance: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
        maxStacks: 5,
        tooltip: 'Removed if you take any health damage.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'negate',
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'all',
    },
  ],
};

// === TIER 4 BUFFS ===

// Apex passive - staying untouched sharpens you into a killer, not just a bruiser
export const insufferable: Buff = {
  name: 'Insufferable',
  icon: insufferableIcon,
  canStack: false,
  stacks: 1,
  statsTooltip:
    "<name>Critical Chance</name>: <num>+2%</num> and <name>Overcrit</name>: <num>+2%</num> for each round you haven't taken health damage from an attack (maximum of <num>+50%</num>). Resets when you take health damage from an attack.",
  stats: {
    critchance: {
      value: 2,
      stat: undefined,
      eqn: 'count',
      max: {
        value: 50,
        stat: undefined,
      },
    },
    overcrit: {
      value: 2,
      stat: undefined,
      eqn: 'count',
      max: {
        value: 50,
        stat: undefined,
      },
    },
  },
  initialState: {
    count: '0',
  },
  stateTooltip: 'Rounds without taking health damage from an attack: <num>{count}</num>',
  onRoundEffects: [
    {
      kind: 'setState',
      key: 'count',
      value: {
        value: 1,
        stat: undefined,
        eqn: 'count + 1',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeEnemyDamage',
      effects: [
        {
          kind: 'setState',
          condition: {
            kind: 'condition',
            condition: `${flag(disregardTheWeak.name)} ? damage >= 0.2 * maxhp : 1`,
          },
          key: 'count',
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
  ],
  iconBadgeValue: {
    value: 1,
    stat: undefined,
    eqn: 'count',
  },
};

export const prideEssence: LifeEssenceItem = {
  kind: 'life_essence',
  name: 'Pride Essence',
  description: 'The unbreaking faith in oneself.',
  icon: icon,
  color: '#ff9900',
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  thresholds: [
    {
      level: 1,
      buffs: [unblemished],
      techniques: [],
    },
    {
      level: 2,
      buffs: [],
      techniques: [ironComposure],
    },
    {
      level: 3,
      buffs: [disregardTheWeak],
      techniques: [justifiedArrogance],
    },
    {
      level: 4,
      buffs: [insufferable],
      techniques: [],
    },
  ],
};
