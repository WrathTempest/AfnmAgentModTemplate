import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { shujingResonance } from '../buffs/shujingResonance';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shujingPhaseFracture: BattleArt = {
  name: 'Shujing Phase Fracture',
  icon: star,
  type: 'special',
  school: 'none',
  role: 'striker',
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
      amount: { value: 3.08, stat: 'power' },
      damageType: 'disruption',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    { resource: shujingResonance.name, amount: { value: 5, stat: undefined } },
  ],
  castTime: 2,
  cooldown: 0,
};
