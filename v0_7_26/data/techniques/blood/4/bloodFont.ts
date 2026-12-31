import { Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { bloodCorruption, bloodReinforcement, bloodReservoir } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/BloodFont.png';

export const bloodFont: Technique = {
  name: 'Blood Font',
  icon: iconAsset,
  type: 'blood',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Blood Font',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'After each technique if you do not have enough <name>Blood Reservoir</name> to block all remaining damage from <name>Blood Corruption</name> then gain {buffSelf.amount} of {buffSelf.buff}, doubled if the remaining <name>Blood Corruption</name> damage would kill you. At the end of each round lose a stack.',
        afterTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(bloodReservoir.name)} < (${flag(bloodCorruption.name)} - ${flag(bloodReinforcement.name)}) * 5`,
            },
            buff: bloodReservoir,
            amount: {
              value: 5,
              stat: undefined,
              eqn: `1 + (((${flag(bloodCorruption.name)} - ${flag(bloodReinforcement.name)} - floor(${flag(bloodReservoir.name)} / 5)) * (maxhp * 0.05) > hp) ? 1 : 0)`,
              upgradeKey: 'reservoirStacks',
            },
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
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Blood Font', 1),
    reservoirStacks: createStacksUpgradeMap('reservoirStacks', 'empowered', bloodReservoir.name, 2),
  },
};
