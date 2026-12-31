import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/heavenlyRejection.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

export const heavenlyRejection: Technique = {
  name: 'Heavenly Rejection',
  icon: icon,
  type: 'celestial',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Heavenly Rejection',
        icon: icon,
        canStack: true,
        statsTooltip: `Damage Boost: <num>-1%</num> per <num>4</num> <name>Sunlight</name> on your opponent (maximum of <num>-50%</num>)
        <br/>
        Barrier Boost: <num>-1%</num> per <num>4</num> <name>Moonlight</name> on your opponent (maximum of <num>-50%</num>)
        <br/>
        Healing Boost: <num>-1%</num> per <num>4</num> <name>Moonlight</name> on your opponent (maximum of <num>-50%</num>)
        <br/>
        Temporary Health Boost: <num>-1%</num> per <num>4</num> <name>Moonlight</name> on your opponent (maximum of <num>-50%</num>)
        `,
        stats: {
          damageBoost: {
            value: -0.25,
            stat: undefined,
            eqn: 'target.Sunlight',
            max: {
              value: -50,
              stat: undefined,
            },
          },
          barrierBoost: {
            value: -0.25,
            stat: undefined,
            eqn: 'target.Moonlight',
            max: {
              value: -50,
              stat: undefined,
            },
          },
          healingBoost: {
            value: -0.25,
            stat: undefined,
            eqn: 'target.Moonlight',
            max: {
              value: -50,
              stat: undefined,
            },
          },
          temphpBoost: {
            value: -0.25,
            stat: undefined,
            eqn: 'target.Moonlight',
            max: {
              value: -50,
              stat: undefined,
            },
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Heavenly Rejection', 1),
  },
};
