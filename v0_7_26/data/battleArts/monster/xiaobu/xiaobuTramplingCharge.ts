import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { xiaobuLoweredHorns } from '../buffs/xiaobuLoweredHorns';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const xiaobuTramplingCharge: BattleArt = {
  name: 'Xiaobu Trampling Charge',
  icon: crush,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 70,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.57, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'move',
      mode: 'knockback',
      amount: { value: 2.5, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: xiaobuLoweredHorns,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 2,
  cooldown: 10,
};
