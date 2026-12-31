import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shizheQiCascade: BattleArt = {
  name: 'Shizhe Qi Cascade',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'line',
    center: 'self',
    range: 'far',
    width: 'close',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.871, stat: 'power' },
      damageType: 'normal',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.6,
  cooldown: 7,
};
