import type { BattleArt } from '../../../../types/battleArt';
import star from '../../../../assets/monster/techniques/meteor.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const fuyunFallingConstellation: BattleArt = {
  name: 'Fuyun Falling Constellation',
  icon: star,
  type: 'finisher',
  school: 'none',
  role: 'striker',
  targetting: { target: 'enemy', range: 'far', selection: 'closest', count: 3 },
  effects: [
    { kind: 'damage', amount: { value: 0.374, stat: 'power' }, delay: 1.2 },
    { kind: 'damage', amount: { value: 0.374, stat: 'power' }, delay: 2.4 },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  finisher: { requiredQi: 25 },
  castTime: 1.5,
  cooldown: 0,
  tracking: 'location',
};
