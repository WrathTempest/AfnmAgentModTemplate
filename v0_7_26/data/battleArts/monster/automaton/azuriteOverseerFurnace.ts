import type { BattleArt } from '../../../../types/battleArt';
import { azuriteFurnaceVent } from './azuriteFurnaceVent';
import { azuriteFurnaceHeat } from '../buffs/azuriteFurnaceHeat';

export const azuriteOverseerFurnace: BattleArt = {
  ...azuriteFurnaceVent,
  name: 'Azurite Overseer Furnace',
  targetting: {
    target: 'enemy',
    type: 'cone',
    center: 'self',
    range: 'far',
    angle: 140,
  },
  castTime: 2,
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.65, stat: 'power' },
      damageType: 'disruption',
    },
  ],
  costs: [
    {
      resource: azuriteFurnaceHeat.name,
      amount: { value: 3, stat: undefined },
    },
  ],
};
