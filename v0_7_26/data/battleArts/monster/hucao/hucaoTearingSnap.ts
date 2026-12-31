import type { BattleArt } from '../../../../types/battleArt';
import fang from '../../../../assets/monster/techniques/attack2.png';
import { hucaoTornFlesh } from '../buffs/hucaoTornFlesh';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const hucaoTearingSnap: BattleArt = {
  name: 'Hucao Tearing Snap',
  icon: fang,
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
      amount: { value: 0.516, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: hucaoTornFlesh,
      amount: { value: 1, stat: undefined },
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
