import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { fengHaoStormScales } from '../buffs/fengHaoStormScales';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fengHaoStormMantle: BattleArt = {
  name: 'Feng Hao Storm Mantle',
  icon: shell,
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  effects: [
    {
      kind: 'createBuff',
      buff: fengHaoStormScales,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
    { kind: 'barrier', amount: { value: 0.187, stat: 'power' } },
    { kind: 'cleanse', amount: { value: 8, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 14,
};
