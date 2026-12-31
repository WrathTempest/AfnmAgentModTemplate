import { BATTLE_RANGE } from '../../../../battle/rules';
import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const baijinCarrionDive: BattleArt = {
  name: 'Baijin Carrion Dive',
  icon: fang,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: {
      kind: 'condition',
      condition: 'target.hp < target.maxhp * 0.5',
    },
  },
  effects: [
    {
      kind: 'move',
      mode: 'jumpToEnemy',
      amount: { value: BATTLE_RANGE.far, stat: undefined },
    },
    {
      kind: 'damage',
      amount: { value: 0.808, stat: 'power' },
      damageType: 'normal',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1,
  cooldown: 8,
};
