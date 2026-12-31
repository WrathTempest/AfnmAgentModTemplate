import { blossomVfx } from '../../../vfx/techniques/blossom';
import { nourishingPetalsVfx } from '../../../vfx/actions/nourishing-petals';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blossom/nourishingPetals.png';
import { bloomSap } from './bloomSap';

export const nourishingPetals: BattleArt = {
  name: 'Nourishing Petals',
  icon,
  vfx: [{ ...blossomVfx, attack: [nourishingPetalsVfx] }],
  type: 'martial',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      friends: {
        target: 'selfOrAlly',
        range: 'far',
        count: 1,
        selection: {
          lowest: 'healthPercent',
        },
      },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.28, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: bloomSap,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'heal',
      targetting: 'friends',
      amount: { value: 0.1, stat: 'power' },
    },
  ],
};
