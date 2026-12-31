import { BATTLE_RANGE } from '../../../../battle/rules';
import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { fangxieConcealingHide } from '../buffs/fangxieConcealingHide';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fangxieHiddenAmbush: BattleArt = {
  name: 'Fangxie Hidden Ambush',
  icon: fang,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'backline',
  },
  effects: [
    {
      kind: 'move',
      mode: 'flank',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 3.41, stat: 'power' },
      damageType: 'normal',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    {
      resource: fangxieConcealingHide.name,
      amount: { value: 5, stat: undefined },
    },
  ],
  castTime: 1.4,
  cooldown: 0,
};
