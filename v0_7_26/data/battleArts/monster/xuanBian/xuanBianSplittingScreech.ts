import type { BattleArt } from '../../../../types/battleArt';
import cry from '../../../../assets/monster/techniques/buff3.png';
import { xuanBianScreech } from '../buffs/xuanBianScreech';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const xuanBianSplittingScreech: BattleArt = {
  name: 'Xuan Bian Splitting Screech',
  icon: cry,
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
      amount: { value: 0.233, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: xuanBianScreech,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'stun', duration: { value: 0.311, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 10,
};
