import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { tianshanOrbitingPeaks } from '../buffs/tianshanOrbitingPeaks';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const tianshanRisingPeak: BattleArt = {
  name: 'Tianshan Rising Peak',
  icon: crush,
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.35, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      buff: tianshanOrbitingPeaks,
      amount: { value: 1, stat: undefined },
      targetting: 'self',
    },
  ],
  castTime: 0.35,
  cooldown: 0,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
};
