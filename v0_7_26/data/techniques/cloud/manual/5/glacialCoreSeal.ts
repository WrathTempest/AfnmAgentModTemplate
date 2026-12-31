import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/cloud/glacialCoreSeal.png';
import { frostVfx } from '../../../../vfx/techniques/frost';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { clouds, blizzardAspect } from '../../cloud';

const glacialCoreSealBuff: Buff = {
  vfx: [frostVfx],
  name: 'Glacial Core Seal',
  icon,
  canStack: true,
  stats: undefined,
  type: 'cloud',
  tooltip:
    'Each time you take damage to your barrier, take an additional {damageSelf.amount} <name>Disruption Damage</name>. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: 'takeBarrierDamage',
      effects: [
        {
          kind: 'damageSelf',
          damageType: 'disruption',
          amount: {
            value: 0.4,
            stat: 'power',
            upgradeKey: 'power',
          },
        },
      ],
    },
  ],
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
};

export const glacialCoreSeal: Technique = {
  name: 'Glacial Core Seal',
  icon,
  type: 'cloud',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: glacialCoreSealBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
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
    stacks: createStacksInflictedUpgradeMap('stacks', 'empowered', glacialCoreSealBuff.name, 1),
  },
};
