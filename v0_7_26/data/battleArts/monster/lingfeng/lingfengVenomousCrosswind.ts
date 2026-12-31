import type { BattleArt } from '../../../../types/battleArt';
import venom from '../../../../assets/monster/techniques/buff4.png';
import { lingfengVenom } from '../buffs/lingfengVenom';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const lingfengVenomousCrosswind: BattleArt = {
  name: 'Lingfeng Venomous Crosswind',
  icon: venom,
  type: 'special',
  school: 'none',
  role: 'controller',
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
      amount: { value: 0.588, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: lingfengVenom,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'move', mode: 'knockback', amount: { value: 2, stat: undefined } },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  castTime: 1.5,
  cooldown: 8,
};
