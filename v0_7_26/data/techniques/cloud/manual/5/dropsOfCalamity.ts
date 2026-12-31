import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/cloud/dropletsOfCalamity.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import { monsoonAspect } from '../../cloud';
import {
  calamityBurstVfx,
  calamityRainVfx,
  calamityCloudState,
} from '../../../../vfx/signatures/calamity';

export const dropsOfCalamity: Technique = {
  name: 'Drops of Calamity',
  icon,
  type: 'cloud',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  dropletCost: 4,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Drops of Calamity',
        icon,
        type: 'cloud',
        canStack: true,
        vfxState: calamityCloudState,
        stats: undefined,
        stacks: 1,
        tooltip:
          'For each stack of <name>Monsoon</name> you gain, deal {intercept.damage.amount} damage per stack of <name>Drops of Calamity</name>, then gain <num>1</num> stack of <name>Drops of Calamity</name>. At the end of each round, deal {round.damage.amount} damage per stack, then remove all stacks.',
        onRoundEffects: [
          {
            kind: 'damage',
            vfx: [calamityBurstVfx],
            amount: {
              value: 2,
              stat: 'power',
              scaling: 'stacks',
              upgradeKey: 'power',
            },
          },
          {
            kind: 'negate',
          },
        ],
        interceptBuffEffects: [
          {
            buff: monsoonAspect,
            effects: [
              {
                kind: 'damage',
                vfx: [calamityRainVfx],
                amount: {
                  value: 0.1,
                  stat: 'power',
                  eqn: 'intercepted * stacks',
                  upgradeKey: 'power',
                },
              },
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                  eqn: 'intercepted',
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
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
