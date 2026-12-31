import { blightFungus } from '../../summons/blightFungus';
import { blossomVfx } from '../../../vfx/techniques/blossom';
import { rottingSporeVfx } from '../../../vfx/actions/rotting-spore';
import { fungalGrowthVfx } from '../../../vfx/actions/fungal-growth';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blossom/spreadingHost.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const spreadingHostBuff: BattleBuff = {
  name: 'Spreading Host',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },
  ownedStats: {
    family: blightFungus.family,
    label: 'your fungi',
    stats: {
      damageBoost: { value: 20.1, stat: undefined },
      healingBoost: { value: 20.1, stat: undefined },
      damageReduction: { value: 10.1, stat: undefined },
    },
  },
  targetting: {
    target: 'self',
    named: {
      fungi: {
        target: 'owned',
        type: 'all',
        family: blightFungus.family,
        familyLabel: 'fungi',
      },
    },
  },
  intervalEffects: [
    { interval: 1, effects: [{ kind: 'command', targetting: 'fungi' }] },
  ],
};
export const spreadingHost: BattleArt = {
  name: 'Spreading Host',
  icon,
  vfx: [
    {
      ...blossomVfx,
      attack: [{ ...rottingSporeVfx, size: 85 }],
      support: [{ ...fungalGrowthVfx, size: 80 }],
    },
  ],
  type: 'finisher',
  school: 'blossom',
  role: 'summoner',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      fungi: {
        target: 'owned',
        type: 'all',
        family: blightFungus.family,
        familyLabel: 'fungi',
      },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'summon',
      unit: blightFungus,
      amount: { value: 1, stat: undefined },
      maxActive: 3,
      endsOnSourceDefeat: true,
    },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: spreadingHostBuff,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'command', targetting: 'fungi' },
  ],
};
