import { BATTLE_RANGE } from '../../../../battle/rules';
import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const baiXiongIceBreakingLunge: BattleArt = {
  name: 'Bai Xiong Ice-breaking Lunge',
  icon: crush,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'preparing',
  },
  effects: [
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.399, stat: 'power' },
      damageType: 'normal',
    },
    { kind: 'stun', duration: { value: 0.399, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 10,
};
