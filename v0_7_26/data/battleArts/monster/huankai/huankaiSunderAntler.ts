import type { BattleArt } from '../../../../types/battleArt';
import spike from '../../../../assets/monster/techniques/attack7.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const huankaiSunderAntler: BattleArt = {
  name: 'Huankai Sunder Antler',
  icon: spike,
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
      amount: { value: 0.904, stat: 'power' },
      damageType: 'disruption',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
