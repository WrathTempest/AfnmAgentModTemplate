import { blossomVfx } from '../../vfx/techniques/blossom';
import { fungalGrowthVfx } from '../../vfx/actions/fungal-growth';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/techniques/blossom/FungalVitality1.png';

export const mendingSpores: BattleArt = {
  name: 'Mending Spores',
  icon,
  vfx: [{ ...blossomVfx, support: [fungalGrowthVfx] }],
  type: 'martial',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
  },
  castTime: 0.25,
  cooldown: 1.5,
  effects: [
    {
      kind: 'heal',
      amount: { value: 1.25, stat: 'power' },
    },
  ],
};
