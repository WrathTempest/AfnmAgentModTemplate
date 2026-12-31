import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { shamenSandArmour } from '../buffs/shamenSandArmour';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shamenArmouredCharge: BattleArt = {
  name: 'Shamen Armoured Charge',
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
      amount: { value: 0.699, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.04, stat: 'maxhp' },
      damageType: 'true',
    },
    {
      kind: 'createBuff',
      buff: shamenSandArmour,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.8,
  cooldown: 9,
};
