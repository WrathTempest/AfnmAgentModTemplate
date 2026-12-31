import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { shasheCoils } from '../buffs/shasheCoils';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shasheCrushingCoils: BattleArt = {
  name: 'Shashe Crushing Coils',
  icon: fang,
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
      amount: { value: 0.16, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: shasheCoils,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
