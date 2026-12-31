import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/cloud/monsoonRupture.png';
import { createPowerUpgradeMap, createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';
import { clouds, monsoonAspect, thunderAspect } from '../../cloud';

export const monsoonRuptureDebuff: Buff = {
  name: 'Monsoon Rupture',
  icon,
  type: 'cloud',
  canStack: true,
  stats: undefined,
  stacks: 1,
  tooltip:
    'Take {damageInterceptor.increasePercent} more <name>Cloud</name> damage per stack. At the end of each round, halve the stacks.',
  damageInterceptorEffects: [
    {
      techniqueElements: ['cloud'],
      damageModifier: {
        kind: 'increase',
        percent: { value: 10, stat: undefined, scaling: 'stacks', upgradeKey: 'rupture' },
      },
    },
  ],
  onRoundEffects: [{ kind: 'multiply', amount: { value: -0.5, stat: undefined } }],
};

export const monsoonRupture: Technique = {
  name: 'Monsoon Rupture',
  icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  maxInstances: 1,
  costs: [{ buff: clouds, amount: 5 }],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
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
    {
      kind: 'buffTarget',
      buff: monsoonRuptureDebuff,
      isAdditionalTooltip: true,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 30,
          increment: 30,
          additiveEqn: '1',
          stat: undefined,
          scaling: monsoonAspect.name,
          buff: monsoonAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: { value: 5, stat: undefined },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    rupture: createUpgradeMapStepped(
      'rupture',
      'empowered',
      'Each stack of <name>Monsoon Rupture</name> makes the target take an extra <num>{change}%</num> of incoming <name>Cloud</name> damage.',
      5,
    ),
  },
};
