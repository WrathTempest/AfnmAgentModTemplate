import type { BattleArt } from '../../../../types/battleArt';
import shell from '../../../../assets/monster/techniques/block1.png';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const azuritePressureSeal: BattleArt = {
  name: 'Azurite Pressure Seal',
  icon: shell,
  type: 'utility',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  effects: [
    { kind: 'barrier', amount: { value: 1.2, stat: 'power' } },
    { kind: 'cleanse', amount: { value: 8, stat: undefined } },
  ],
  castTime: 0.9,
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  cooldown: 8,
};
