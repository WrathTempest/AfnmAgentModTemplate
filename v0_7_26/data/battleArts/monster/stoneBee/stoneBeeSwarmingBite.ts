import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { stoneBeeSwarm } from '../buffs/stoneBeeSwarm';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const stoneBeeSwarmingBite: BattleArt = {
  name: 'Stone Bee Swarming Bite',
  icon: fang,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.529, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: stoneBeeSwarm,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
