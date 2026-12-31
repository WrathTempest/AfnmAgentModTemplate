import { blossomVfx } from '../../vfx/techniques/blossom';
import { fungalGrowthVfx } from '../../vfx/actions/fungal-growth';
import { deathbloomBurstVfx } from '../../vfx/actions/deathbloom-burst';
import type { BattleArt } from '../../../types/battleArt';
import icon from '../../../assets/techniques/blossom/fungalDeathbloom3.png';

export const deathbloomGuard: BattleArt = {
  name: 'Deathbloom Guard',
  icon,
  vfx: [{ ...blossomVfx, attack: [deathbloomBurstVfx], support: [fungalGrowthVfx] }],
  type: 'martial',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'ally',
    range: 'close',
    count: 1,
    selection: { lowest: 'healthPercent' },
    named: {
      burstEnemies: {
        target: 'enemy',
        type: 'circle',
        center: 'source',
        range: 'close',
      },
    },
  },
  castTime: 0,
  cooldown: 0,
  effects: [
    {
      kind: 'intercept',
      percent: { value: 50, stat: undefined },
      interceptor: 'caster',
      guardRange: 'close',
    },
  ],
  triggeredEffects: [
    {
      trigger: 'defeated',
      effects: [
        {
          kind: 'damage',
          targetting: 'burstEnemies',
          amount: { value: 1.5, stat: 'power' },
          damageType: 'normal',
        },
      ],
    },
  ],
};
