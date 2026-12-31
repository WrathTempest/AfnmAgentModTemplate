import { Buff } from '../../../../../types/buff';
import { Technique } from '../../../../../types/technique';
import { momentum } from '../../../fist/3/spinningKick';
import { flow } from '../../../fist/flow';
import { temperedTrigger } from '../../../weapon/weapon';
import { flag } from '../../../../../util/flag';

import icon from '../../../../../assets/techniques/dual/CycloneArsenal.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

const cycloneArsenalBuff: Buff = {
  name: 'Cyclone Arsenal',
  icon,
  canStack: true,
  type: ['fist', 'weapon'],
  stats: undefined,
  tooltip:
    'After each technique, if you have <name>Momentum</name> or <name>Unstoppable Momentum</name>, <name>Temper</name> all your <name>Dancing Weapons</name> by <num>1</num>. At the end of each round lose a stack.',
  afterTechniqueEffects: [
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      condition: {
        kind: 'condition',
        condition: `${flag(momentum.name)} + ${flag('Unstoppable Momentum')} > 0`,
      },
      amount: {
        value: 1,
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
};

export const cycloneArsenal: Technique = {
  vfxPriority: 'featured',
  name: 'Cyclone Arsenal',
  icon,
  type: ['fist', 'weapon'],
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: flow,
      amount: 7,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: cycloneArsenalBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', cycloneArsenalBuff.name, 1),
  },
};
