import { blightFungus } from '../../../summons/blightFungus';
import { blossomVfx } from '../../../../vfx/techniques/blossom';
import { rottingSporeVfx } from '../../../../vfx/actions/rotting-spore';
import { fungalGrowthVfx } from '../../../../vfx/actions/fungal-growth';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/techniques/blossom/fungalBlight3.png';
import { graveMulch } from '../graveMulch';

export const blightColony: BattleArt = {
  name: 'Blight Colony',
  icon,
  vfx: [{ ...blossomVfx, attack: [rottingSporeVfx], support: [fungalGrowthVfx] }],
  type: 'special',
  school: 'blossom',
  role: 'summoner',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: graveMulch.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'summon',
      unit: blightFungus,
      amount: { value: 1, stat: undefined },
      maxActive: 3,
      endsOnSourceDefeat: true,
    },
  ],
};
