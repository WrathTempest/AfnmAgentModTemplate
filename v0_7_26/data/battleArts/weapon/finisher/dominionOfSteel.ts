import { weaponVfx } from '../../../vfx/techniques/weapon';
import { thousandBladeAssemblyVfx } from '../../../vfx/actions/thousand-blade-assembly';
import { swordNurseryVfx } from '../../../vfx/actions/sword-nursery';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/weapon/dominionOfSteel.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import { flyingSword } from '../../summons/flyingSword';
export const dominionOfSteelBuff: BattleBuff = {
  name: 'Dominion of Steel',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 4, stat: undefined },
  ownedStats: {
    family: flyingSword.family,
    label: 'your swords',
    stats: { actionSpeed: { value: 147, stat: undefined } },
  },
};
export const dominionOfSteel: BattleArt = {
  name: 'Dominion of Steel',
  icon,
  vfx: [
    {
      ...weaponVfx,
      attack: [
        {
          ...thousandBladeAssemblyVfx,
          name: 'Dominion of Steel',
          count: 3,
          size: 86,
        },
      ],
      support: [swordNurseryVfx],
    },
  ],
  type: 'finisher',
  school: 'weapon',
  role: 'summoner',
  targetting: {
    target: 'self',
    named: {
      enemies: {
        target: 'enemy',
        range: 'far',
        count: 1,
        selection: 'closest',
        origin: { owned: flyingSword.family },
      },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'summon',
      unit: flyingSword,
      amount: { value: 3, stat: undefined },
      maxActive: 8,
      endsOnSourceDefeat: true,
    },
    {
      kind: 'createBuff',
      buff: dominionOfSteelBuff,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      targetting: 'enemies',
      amount: { value: 0.367, stat: 'power' },
      hits: { value: 4, stat: undefined },
      interval: 0.3,
    },
  ],
};
