import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shujingResonanceCollapse: BattleArt = {
  name: 'Shujing Resonance Collapse',
  icon: star,
  type: 'finisher',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'circle',
    center: 'self',
    range: 'far',
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.232, stat: 'power' },
      damageType: 'disruption',
    },
    { kind: 'stun', duration: { value: 0.137, stat: undefined } },
    { kind: 'damage', amount: { value: 0.191, stat: 'power' }, delay: 1.5 },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 2.5,
  cooldown: 0,
};
