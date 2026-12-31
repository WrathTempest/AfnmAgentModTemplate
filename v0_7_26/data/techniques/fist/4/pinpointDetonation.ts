import { pinpointState } from '../../../vfx/states/combatStates';
import { pinpointVfx } from '../../../vfx/signatures/gapProfiles';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/fist/pinpointDetonation.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { flow } from '../flow';

export const pinpointDetonation: Technique = {
  name: 'Pinpoint Detonation',
  icon: icon,
  type: 'fist',
  dropletCost: 3,
  realm: 'coreFormation',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        vfx: [pinpointVfx],
        vfxState: pinpointState,
        name: 'Pinpoint Detonation',
        icon: icon,
        canStack: false,
        stats: undefined,
        isDroplet: true,
        type: 'fist',
        initialState: {
          active: '1',
        },
        tooltip:
          'At the start of each round, consume <num>3</num> <name>Flow</name> to activate for that round. While active, each critical damage deals an additional hit of {damage.amount} damage with <num>+50%</num> <name>Overcrit</name>.',
        onRoundStartEffects: [
          {
            kind: 'setState',
            key: 'active',
            value: { value: 0, stat: undefined },
            mode: 'set',
          },
          {
            kind: 'setState',
            key: 'active',
            value: { value: 1, stat: undefined },
            mode: 'set',
            condition: {
              kind: 'buff',
              buff: flow,
              mode: 'more',
              count: 3,
            },
          },
          {
            kind: 'consumeSelf',
            buff: flow,
            amount: {
              value: 3,
              stat: undefined,
            },
            condition: {
              kind: 'buff',
              buff: flow,
              mode: 'more',
              count: 3,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'critDamage',
            effects: [
              {
                kind: 'damage',
                condition: {
                  kind: 'condition',
                  condition: 'active > 0',
                },
                amount: {
                  value: 0.5,
                  stat: 'power',
                  upgradeKey: 'power',
                },
                statChanges: {
                  overcrit: {
                    value: 50,
                    stat: undefined,
                  },
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
