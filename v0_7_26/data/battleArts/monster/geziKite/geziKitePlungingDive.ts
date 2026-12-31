import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';
import { BATTLE_RANGE } from '../../../../battle/rules';

export const geziKitePlungingDive: BattleArt = {
  name: 'Gezi Kite Plunging Dive',
  icon: spike,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'furthest',
  },
  effects: [
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.768, stat: 'power' },
      damageType: 'normal',
    },
    { kind: 'stun', duration: { value: 0.269, stat: undefined } },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.2,
  cooldown: 10,
};
