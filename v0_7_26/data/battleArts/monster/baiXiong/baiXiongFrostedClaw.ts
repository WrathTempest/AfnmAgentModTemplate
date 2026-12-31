import type { BattleArt } from '../../../../types/battleArt';
import claw from '../../../../assets/monster/techniques/attack1.png';
import { baiXiongFrost } from '../buffs/baiXiongFrost';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const baiXiongFrostedClaw: BattleArt = {
  name: 'Bai Xiong Frosted Claw',
  icon: claw,
  type: 'martial',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.316, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: baiXiongFrost,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
