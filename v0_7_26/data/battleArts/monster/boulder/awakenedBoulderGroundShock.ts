import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { boulderImpact } from '../buffs/boulderImpact';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const awakenedBoulderGroundShock: BattleArt = {
  name: 'Awakened Boulder Ground Shock',
  icon: crush,
  type: 'special',
  school: 'none',
  role: 'controller',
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
      amount: { value: 0.824, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: boulderImpact,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'move', mode: 'knockback', amount: { value: 2, stat: undefined } },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.8,
  cooldown: 10,
};
