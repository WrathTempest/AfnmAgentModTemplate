import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { maLingzhuMomentum } from '../buffs/maLingzhuMomentum';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const maLingzhuBreakTheLine: BattleArt = {
  name: 'Ma Lingzhu Break the Line',
  icon: crush,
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
      amount: { value: 1.82, stat: 'power' },
      damageType: 'normal',
    },
    { kind: 'move', mode: 'knockback', amount: { value: 3, stat: undefined } },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    { resource: maLingzhuMomentum.name, amount: { value: 5, stat: undefined } },
  ],
  castTime: 2,
  cooldown: 0,
};
