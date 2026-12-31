import { frostVfx } from '../../vfx/techniques/frost';
import { frostbiteState } from '../../vfx/states/combatStates';
import { Buff } from '../../../types/buff';

import cloudsImg from '../../../assets/techniques/cloud/clouds/clouds.png';
import thunderImg from '../../../assets/techniques/cloud/clouds/thunder.png';
import galeImg from '../../../assets/techniques/cloud/clouds/gale.png';
import mistImg from '../../../assets/techniques/cloud/clouds/mist.png';
import monsoonImg from '../../../assets/techniques/cloud/clouds/monsoon.png';
import blizzardImg from '../../../assets/techniques/cloud/clouds/blizzard.png';
import { flag } from '../../../util/flag';
import iconAsset from '../../../assets/techniques/cloud/FrozenStorm.png';

export const aspectType = 'Storm Aspect';

export const thunderAspectName = 'Thunder';
export const galeAspectName = 'Gale';
export const mistAspectName = 'Mist';
export const monsoonAspectName = 'Monsoon';
export const blizzardAspectName = 'Blizzard';

export const clouds: Buff = {
  name: 'Clouds',
  icon: cloudsImg,
  canStack: true,
  stats: undefined,
  effectHint: 'Spent to activate certain Cloud techniques',
  stacks: 1,
  combatImage: {
    image: cloudsImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: 0, y: 30 },
  },
  cantUpgrade: true,
};

export const thunderAspect: Buff = {
  name: thunderAspectName,
  icon: thunderImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  buffType: aspectType,
  additionalTooltip: 'This is a <name>Storm Aspect</name>.',
  tooltip:
    'Each time you gain <name>Thunder</name> deal {damage.amount} damage, <num>+100%</num> more at <num>3</num> <name>Thunder</name>, each further increment requiring <num>1</num> more (<num>3</num>, <num>7</num>, <num>12</num>, <num>18</num>...).',
  interceptBuffEffects: [
    {
      buff: thunderAspectName,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.032,
            stat: 'power',
            eqn: 'intercepted',
            multiplier: {
              value: 1 / 3,
              increment: 1,
              additiveEqn: '1',
              stat: undefined,
              scaling: thunderAspectName,
            },
          },
        },
      ],
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    image: thunderImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: 0, y: -20 },
  },
};

export const galeAspect: Buff = {
  name: galeAspectName,
  icon: galeImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  buffType: aspectType,
  additionalTooltip: 'This is a <name>Storm Aspect</name>.',
  onRoundStartEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.016,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    image: galeImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: 50, y: 0 },
  },
};

export const mistAspect: Buff = {
  name: mistAspectName,
  icon: mistImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  buffType: aspectType,
  additionalTooltip: 'This is a <name>Storm Aspect</name>.',
  afterTechniqueEffects: [
    {
      kind: 'heal',
      condition: {
        kind: 'hp',
        percentage: 100,
        mode: 'less',
      },
      amount: {
        value: 0.008,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    image: mistImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: -50, y: -20 },
  },
};

export const monsoonAspect: Buff = {
  name: monsoonAspectName,
  icon: monsoonImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  buffType: aspectType,
  additionalTooltip: 'This is a <name>Storm Aspect</name>.',
  onRoundStartEffects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Downpour',
        icon: monsoonImg,
        canStack: true,
        stats: {
          weakness: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    image: monsoonImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: -50, y: 30 },
  },
};

export const frozenStormBuff: Buff = {
  name: 'Frozen Storm',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip: '<name>Blizzard</name> inflicts <num>+100%</num> stacks of <name>Frostbite</name>.',
};

export const frostbiteDebuff: Buff = {
  vfxState: frostbiteState,
  vfx: [frostVfx],
  name: 'Frostbite',
  icon: blizzardImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  tooltip:
    'Each time you take damage to your health, take an additional {damageSelf.amount} damage per stack of <name>Frostbite</name>. Removed at the end of the round.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.007,
            stat: 'power',
            scaling: 'stacks',
          },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const blizzardAspect: Buff = {
  name: blizzardAspectName,
  icon: blizzardImg,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  buffType: aspectType,
  additionalTooltip: 'This is a <name>Storm Aspect</name>.',
  onRoundStartEffects: [
    {
      kind: 'buffTarget',
      buff: frostbiteDebuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: 'stacks',
        eqn: `1 + (${flag(frozenStormBuff.name)} ? 1 : 0)`,
      },
    },
  ],
  stacks: 1,
  cantUpgrade: true,
  combatImage: {
    image: blizzardImg,
    position: 'floating',
    entrance: 'grow',
    stacksScale: 0.1,
    offset: { x: 50, y: 30 },
  },
};
