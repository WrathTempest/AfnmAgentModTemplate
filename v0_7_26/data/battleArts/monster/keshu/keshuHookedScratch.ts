import type { BattleArt } from '../../../../types/battleArt';
import claw from '../../../../assets/monster/techniques/attack1.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const keshuHookedScratch: BattleArt = {
  name: 'Keshu Hooked Scratch',
  icon: claw,
  type: 'martial',
  school: 'none',
  role: 'protector',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.859, stat: 'power' },
      damageType: 'normal',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
