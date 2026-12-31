import type { Buff } from '../../../../../types/buff';
import type { Technique } from '../../../../../types/technique';
import { moonlightToSunlight, sunlightToMoonlight } from '../../../celestial/celestial';
import { galeAspect, thunderAspect } from '../../../cloud/cloud';

import icon from '../../../../../assets/techniques/celestial/HeavensRuletheSkies.png';

export const heavensRuleTheSkiesBuff: Buff = {
  name: 'Heavens Rule the Skies',
  icon,
  type: ['celestial', 'cloud'],
  canStack: false,
  stats: undefined,
  stacks: 1,
  isDroplet: true,
  tooltip:
    'When you convert <name>Sunlight</name> into <name>Moonlight</name>, deal {damage.amount} damage, <num>+100%</num> more at <num>3</num> <name>Thunder</name>, each further increment requiring <num>1</num> more (<num>3</num>, <num>7</num>, <num>12</num>, <num>18</num>...).<br/>When you convert <name>Moonlight</name> into <name>Sunlight</name>, gain {barrier.amount} barrier, <num>+100%</num> more at <num>2</num> <name>Gale</name>, each further increment requiring <num>5</num> more (<num>2</num>, <num>9</num>, <num>21</num>, <num>38</num>...).',
  triggeredBuffEffects: [
    {
      trigger: sunlightToMoonlight,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 1,
            stat: 'power',
            multiplier: {
              value: 1 / 3,
              increment: 1,
              additiveEqn: '1',
              stat: undefined,
              scaling: thunderAspect.name,
              buff: thunderAspect,
            },
          },
        },
      ],
    },
    {
      trigger: moonlightToSunlight,
      effects: [
        {
          kind: 'barrier',
          amount: {
            value: 1,
            stat: 'power',
            multiplier: {
              value: 1 / 2,
              increment: 5,
              additiveEqn: '1',
              stat: undefined,
              scaling: galeAspect.name,
              buff: galeAspect,
            },
          },
        },
      ],
    },
  ],
};

export const heavensRuleTheSkies: Technique = {
  name: 'Heavens Rule the Skies',
  icon,
  type: ['celestial', 'cloud'],
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  disableCrystalDrop: true,
  tooltip: 'Gain <name>Heavens Rule the Skies</name>.',
  effects: [
    {
      kind: 'buffSelf',
      buff: heavensRuleTheSkiesBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
