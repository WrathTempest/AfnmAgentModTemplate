import icon from '../../../../../assets/techniques/cloud/shockingResidue.png';
import { Technique } from '../../../../../types';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { clouds, thunderAspect } from '../../cloud';

export const shockingResidue: Technique = {
  name: 'Shocking Residue',
  icon,
  type: 'cloud',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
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
      kind: 'buffSelf',
      buff: {
        name: 'Shocking Residue',
        icon,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'When you gain <name>Clouds</name>, increase them by <num>100%</num> per stack of <name>Shocking Residue</name>, then remove all stacks.',
        buffAmplifierEffects: [
          {
            target: clouds.name,
            modifier: {
              kind: 'multiply',
              value: {
                value: 1,
                stat: undefined,
                scaling: 'stacks',
                additiveEqn: '1',
              },
            },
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
        multiplier: {
          value: 1 / 90,
          increment: 90,
          additiveEqn: '1',
          stat: undefined,
          scaling: thunderAspect.name,
          buff: thunderAspect,
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
