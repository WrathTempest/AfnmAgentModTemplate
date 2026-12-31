import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { clouds, mistAspect } from '../../../cloud/cloud';
import { puppetFlag, temperedTrigger } from '../../../weapon/weapon';
import { flag } from '../../../../../util/flag';

import icon from '../../../../../assets/techniques/cloud/clouds/Mistforge.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

const mistforgeBuff: Buff = {
  name: 'Mistforge',
  icon,
  canStack: true,
  type: ['weapon', 'cloud'],
  stats: undefined,
  tooltip:
    'Before each technique, repair all your <name>Puppets</name> by {repair.amount}. If you have at least <num>5</num> <name>Puppets</name>, also <name>Temper</name> all your <name>Dancing Weapons</name> by <num>1</num>. Then, lose a stack.',
  beforeTechniqueEffects: [
    {
      kind: 'repair',
      group: puppetFlag,
      rule: 'all',
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'repair',
      },
    },
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      condition: {
        kind: 'condition',
        condition: `${flag(puppetFlag)} >= 5`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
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

export const mistforge: Technique = {
  vfxPriority: 'featured',
  name: 'Mistforge',
  icon,
  type: ['cloud', 'weapon'],
  realm: 'lifeFlourishing',
  maxInstances: 1,
  costs: [
    {
      buff: clouds,
      amount: 5,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: mistforgeBuff,
      amount: {
        value: 1,
        stat: undefined,
        multiplier: {
          value: 1 / 4,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: mistAspect.name,
          buff: mistAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: mistAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    repair: createPowerUpgradeMap('repair', 'empowered'),
  },
};
