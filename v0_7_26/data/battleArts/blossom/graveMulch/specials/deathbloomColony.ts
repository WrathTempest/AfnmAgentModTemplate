import { blossomVfx } from '../../../../vfx/techniques/blossom';
import { deathbloomBurstVfx } from '../../../../vfx/actions/deathbloom-burst';
import { fungalGrowthVfx } from '../../../../vfx/actions/fungal-growth';
import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/techniques/blossom/fungalDeathbloom3.png';
import { graveMulch } from '../graveMulch';
import { deathbloomFungus } from '../../../summons/deathbloomFungus';

export const deathbloomColony: BattleArt = {
  name: 'Deathbloom Colony',
  icon,
  vfx: [{ ...blossomVfx, attack: [deathbloomBurstVfx], support: [fungalGrowthVfx] }],
  type: 'special',
  school: 'blossom',
  role: 'summoner',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: graveMulch.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'summon',
      unit: deathbloomFungus,
      amount: { value: 1, stat: undefined },
      maxActive: 3,
      endsOnSourceDefeat: true,
    },
  ],
};
