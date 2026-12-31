import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import { boundPuppet } from '../../summons/boundPuppet';
import { weaponVfx } from '../../../vfx/techniques/weapon';
import { forgingSwordVfx } from '../../../vfx/actions/forging-sword';
import { forgedBastionArrayVfx } from '../../../vfx/actions/forged-bastion-array';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import icon from '../../../../assets/battleArts/weapon/adamantLegion.png';
export const adamantShellBuff: BattleBuff = {
  name: 'Adamant Shell',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },
  stats: {
    maxhp: { value: 0.612, stat: 'power' },
    maxbarrier: { value: 0.408, stat: 'power' },
    damageReduction: { value: 7.15, stat: undefined },
  },
  targetting: {
    target: 'self',
    named: {
      shockwave: {
        target: 'enemy',
        type: 'circle',
        center: 'self',
        range: 'close',
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      effects: [
        {
          kind: 'damage',
          targetting: 'shockwave',
          amount: { value: 0.122, stat: 'power' },
        },
      ],
    },
  ],
};
export const adamantShell: BattleArt = {
  name: 'Adamant Shell',
  icon,
  vfx: [
    {
      ...weaponVfx,
      attack: [{ ...forgingSwordVfx, size: 84 }],
      support: [{ ...forgedBastionArrayVfx, size: 86 }],
    },
  ],
  type: 'finisher',
  school: 'weapon',
  role: 'protector',
  targetting: {
    target: 'owned',
    range: 'far',
    count: 1,
    creation: boundPuppet,
    named: {
      guardedAllies: {
        target: 'selfOrAlly',
        type: 'circle',
        center: 'source',
        range: 'close',
        origin: 'selectedSummon',
        excludeSelected: true,
      },
    },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'createBuff',
      buff: adamantShellBuff,
      amount: { value: 1, stat: undefined },
    },
    { kind: 'heal', amount: { value: 0.612, stat: 'power' } },
    { kind: 'barrier', amount: { value: 0.612, stat: 'power' } },
    {
      kind: 'intercept',
      targetting: 'guardedAllies',
      interceptor: 'owned',
      interceptorFamily: boundPuppet.family,
      guardRange: 'close',
      percent: { value: 33.3, stat: undefined },
      budget: { value: 6.06, stat: 'power' },
      duration: { value: 8, stat: undefined },
    },
  ],
};
