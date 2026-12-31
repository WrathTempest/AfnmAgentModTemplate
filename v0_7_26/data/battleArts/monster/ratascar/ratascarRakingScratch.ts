import type { BattleArt } from '../../../../types/battleArt';
import claw from '../../../../assets/monster/techniques/attack1.png';
import { ratascarScratches } from '../buffs/ratascarScratches';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const ratascarRakingScratch: BattleArt = {
  name: 'Ratascar Raking Scratch',
  icon: claw,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'touch',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.655, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: ratascarScratches,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
