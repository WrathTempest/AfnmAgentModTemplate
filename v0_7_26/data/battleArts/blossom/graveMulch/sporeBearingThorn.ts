import { blossomVfx } from '../../../vfx/techniques/blossom';
import { seedBearingThornVfx } from '../../../vfx/actions/seed-bearing-thorn';
import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blossom/sporeBearingThorn.png';
import { graveMulch } from './graveMulch';
import { mendingFungus } from '../../summons/mendingFungus';
import { fungalGrowthVfx } from '../../../vfx/actions/fungal-growth';

export const sporeBearingThorn: BattleArt = {
  name: 'Spore-bearing Thorn',
  icon,
  vfx: [
    {
      ...blossomVfx,
      attack: [seedBearingThornVfx],
      support: [fungalGrowthVfx],
    },
  ],
  type: 'martial',
  school: 'blossom',
  role: 'summoner',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      woundedAlly: {
        target: 'selfOrAlly',
        range: 'far',
        count: 1,
        selection: { lowest: 'healthPercent' },
        condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
      },
    },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.232, stat: 'power' },
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: graveMulch,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'summon',
      targetting: 'woundedAlly',
      unit: mendingFungus,
      amount: { value: 1, stat: undefined },
      maxActive: 1,
      endsOnSourceDefeat: true,
    },
  ],
};
