import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { yumaoDivinePlumage } from '../buffs/yumaoDivinePlumage';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const yumaoRadiantFeatherStorm: BattleArt = {
  name: 'Yumao Radiant Feather Storm',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: { target: 'enemy', range: 'far', selection: 'closest', count: 3 },
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.41, stat: 'power' },
      damageType: 'normal',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    {
      resource: yumaoDivinePlumage.name,
      amount: { value: 5, stat: undefined },
    },
  ],
  castTime: 1.8,
  cooldown: 0,
};
