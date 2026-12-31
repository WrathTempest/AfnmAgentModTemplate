import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { leachongCamouflage } from '../buffs/leachongCamouflage';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const leachongLeafCamouflage: BattleArt = {
  name: 'Leachong Leaf Camouflage',
  icon: shell,
  type: 'special',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  effects: [
    { kind: 'barrier', amount: { value: 0.146, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: leachongCamouflage,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'move', mode: 'retreat', amount: { value: 2.5, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 10,
};
