import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shizheUnbrokenCascade: BattleArt = {
  name: 'Shizhe Unbroken Cascade',
  icon: star,
  type: 'finisher',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.75, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 0.75, stat: 'power' },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 2.4,
  cooldown: 0,
};
