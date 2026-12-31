import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { blizzardAspect, clouds, frostbiteDebuff } from '../cloud';

import icon from '../../../../assets/techniques/cloud/IcicleSpray.png';

export const icicleSpray: Technique = {
  name: 'Icicle Spray',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  tooltip:
    'Deal {damage.amount} damage <num>3</num> times, then inflict <num>1</num> stack of <name>Frostbite</name> for every <num>3</num> stacks of <name>Blizzard</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.28,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.28,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.28,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: frostbiteDebuff,
      amount: {
        value: 0.3,
        stat: undefined,
        scaling: blizzardAspect.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: blizzardAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
