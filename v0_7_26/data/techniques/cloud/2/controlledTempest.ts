import { Technique } from '../../../../types/technique';
import { clouds, galeAspect, mistAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/controlledTempest.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

export const controlledTempest: Technique = {
  name: 'Controlled Tempest',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Controlled Tempest',
        icon: icon,
        canStack: true,
        stats: undefined,
        tooltip:
          'Before each technique if you have more stacks of <name>Mist</name> than <name>Gale</name>, gain <num>2</num> stacks of <name>Clouds</name>. At the end of each round lose a stack.',
        beforeTechniqueEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'condition',
              condition: `${flag(mistAspect.name)} > ${flag(galeAspect.name)}`,
            },
            buff: clouds,
            amount: {
              value: 2,
              stat: undefined,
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
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Controlled Tempest', 1),
  },
};
