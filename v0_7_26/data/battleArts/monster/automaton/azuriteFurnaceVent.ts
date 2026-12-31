import type { BattleArt } from '../../../../types/battleArt';
import fire from '../../../../assets/monster/techniques/buff9.png';
import { azuriteFurnaceHeat } from '../buffs/azuriteFurnaceHeat';
import { nativeVfx } from '../../../vfx/techniques/native';
import { physicalStrikeVfx } from '../../../vfx/actions/physical-strike';

export const azuriteFurnaceVent: BattleArt = {
  name: 'Azurite Furnace Vent',
  icon: fire,
  type: 'special',
  school: 'none',
  role: 'striker',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'close',
    angle: 70,
  },
  effects: [
    {
      kind: 'damage',
      amount: { value: 2.8, stat: 'power' },
      damageType: 'disruption',
    },
  ],
  vfx: [{ ...nativeVfx, attack: [physicalStrikeVfx] }],
  costs: [
    {
      resource: azuriteFurnaceHeat.name,
      amount: { value: 4, stat: undefined },
    },
  ],
  castTime: 1.6,
  cooldown: 0,
};
