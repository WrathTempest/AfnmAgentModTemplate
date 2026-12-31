import { frostVfx } from '../../../vfx/techniques/frost';
import { gatheringFrostVfx } from '../../../vfx/actions/gathering-frost';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/cloud/frostShard.png';
import { hoarfrost } from './hoarfrost';
import { frostbite } from '../sharedBuffs/frostbite';

export const frostShard: BattleArt = {
  name: 'Frost Shard',
  icon,
  vfx: [{ ...frostVfx, attack: [gatheringFrostVfx] }],
  type: 'martial',
  school: 'cloud',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.335, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: hoarfrost,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: frostbite,
      amount: { value: 1, stat: undefined },
    },
  ],
};
