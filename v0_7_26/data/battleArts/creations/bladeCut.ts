import { weaponVfx } from '../../vfx/techniques/weapon';
import { flyingSwordVfx } from '../../vfx/actions/flying-sword';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/battleArts/creations/bladeCut.png';

export const bladeCut: BattleArt = {
  name: 'Blade Cut',
  icon,
  vfx: [{ ...weaponVfx, attack: [flyingSwordVfx] }],
  type: 'martial',
  school: 'weapon',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
      damageType: 'normal',
    },
  ],
};
