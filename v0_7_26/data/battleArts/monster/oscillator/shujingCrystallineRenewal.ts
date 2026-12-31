import type { BattleArt } from '../../../../types/battleArt';
import mend from '../../../../assets/monster/techniques/block2.png';
import { shujingResonance } from '../buffs/shujingResonance';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const shujingCrystallineRenewal: BattleArt = {
  name: 'Shujing Crystalline Renewal',
  icon: mend,
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  effects: [
    { kind: 'heal', amount: { value: 0.8, stat: 'power' } },
    { kind: 'cleanse', amount: { value: 8, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 12,
  condition: { kind: 'resource', resource: shujingResonance.name, amount: 3 },
};
