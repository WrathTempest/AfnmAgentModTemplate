import type { BattleArt } from '../../../../types/battleArt';
import crush from '../../../../assets/monster/techniques/attackBig3.png';
import { tianshanOrbitingPeaks } from '../buffs/tianshanOrbitingPeaks';
import { tianshanCrushingPressure } from '../buffs/tianshanCrushingPressure';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const tianshanCollapsingMountains: BattleArt = {
  name: 'Tianshan Collapsing Mountains',
  icon: crush,
  type: 'special',
  school: 'none',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      impact: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  effects: [
    {
      kind: 'damage',
      targetting: 'impact',
      amount: { value: 1.3, stat: 'power' },
      damageType: 'normal',
    },
    {
      kind: 'createBuff',
      targetting: 'impact',
      buff: tianshanCrushingPressure,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'move',
      targetting: 'impact',
      mode: 'pull',
      amount: { value: 2.5, stat: undefined },
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    {
      resource: tianshanOrbitingPeaks.name,
      amount: { value: 5, stat: undefined },
    },
  ],
  castTime: 2.2,
  cooldown: 0,
  tracking: 'location',
};
