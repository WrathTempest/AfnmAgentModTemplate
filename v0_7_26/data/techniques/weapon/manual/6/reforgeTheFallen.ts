import { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/weapon/reforgeTheFallen.png';
import { metalShard, puppetFlag } from '../../weapon';

export const reforgeReserve: Buff = {
  name: 'Reforge the Fallen',
  icon,
  type: 'weapon',
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'The next time a <name>Puppet</name> breaks, recreate it with full health and lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: `broken.${puppetFlag}`,
      effects: [
        { kind: 'add', amount: { value: -1, stat: undefined } },
        {
          kind: 'buffSelf',
          buff: { kind: 'triggerSource' },
          amount: { value: 1, stat: undefined },
        },
      ],
    },
  ],
};

export const reforgeTheFallen: Technique = {
  name: 'Reforge the Fallen',
  icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  disableCrystalDrop: true,
  costs: [{ buff: metalShard, amount: 9 }],
  effects: [{ kind: 'buffSelf', buff: reforgeReserve, amount: { value: 1, stat: undefined } }],
};
