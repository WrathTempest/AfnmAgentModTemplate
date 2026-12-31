import type { BattleArt } from '../../../../types/battleArt';
import sweep from '../../../../assets/monster/techniques/attack5.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const huankaiGougeAndSweep: BattleArt = {
  name: 'Huankai Gouge and Sweep',
  icon: sweep,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'line',
    center: 'self',
    range: 'far',
    width: 'touch',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.414, stat: 'power' },
      damageType: 'disruption',
    },
    { kind: 'damage', amount: { value: 0.622, stat: 'power' }, delay: 0.4 },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 9,
  castTime: 1.3,
};
