import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const hucaoFeedingBite: BattleArt = {
  name: 'Hucao Feeding Bite',
  icon: fang,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: { lowest: 'healthPercent' },
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.702, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'heal',
      targetting: 'self',
      amount: { value: 0.51, stat: 'power' },
    },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
};
