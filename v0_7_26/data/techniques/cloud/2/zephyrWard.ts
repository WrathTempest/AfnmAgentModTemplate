import { Technique } from '../../../../types';
import { createBarrierUpgradeMap } from '../../mastery/createUpgradeMap';
import zephyrWardIconAsset from '../../../../assets/techniques/cloud/ZephyrWard.png';
import { clouds, galeAspect } from '../cloud';

export const zephyrWard: Technique = {
  vfxPriority: 'featured',
  name: 'Zephyr Ward',
  icon: zephyrWardIconAsset,
  type: 'cloud',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  costs: [
    {
      buff: clouds,
      amount: 6,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Zephyr Ward',
        icon: zephyrWardIconAsset,
        canStack: true,
        stats: undefined,
        type: 'cloud',
        stacks: 1,
        tooltip:
          'When your barrier breaks, consume a stack to immediately gain {barrier.amount} barrier, <num>+100%</num> more at <num>2</num> <name>Gale</name>, each further increment requiring <num>5</num> more (<num>2</num>, <num>9</num>, <num>21</num>, <num>38</num>...)',
        triggeredBuffEffects: [
          {
            trigger: 'immediateBarrierBreak',
            effects: [
              {
                kind: 'consumeSelf',
                buff: 'self',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
              {
                kind: 'barrier',
                amount: {
                  value: 0.75,
                  stat: 'power',
                  upgradeKey: 'power',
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
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createBarrierUpgradeMap('power', 'empowered'),
  },
};
