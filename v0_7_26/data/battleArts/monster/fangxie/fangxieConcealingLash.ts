import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { fangxieConcealingHide } from '../buffs/fangxieConcealingHide';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fangxieConcealingLash: BattleArt = {
  name: 'Fangxie Concealing Lash',
  icon: spike,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.28, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: fangxieConcealingHide,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
