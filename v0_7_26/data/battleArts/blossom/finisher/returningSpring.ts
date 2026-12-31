import { blossomVfx } from '../../../vfx/techniques/blossom';
import { nourishingPetalsVfx } from '../../../vfx/actions/nourishing-petals';
import { springAfterWinterVfx } from '../../../vfx/actions/spring-after-winter';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blossom/returningSpring.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const returningSpringBuff: BattleBuff = {
  name: 'Returning Spring',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 6, stat: undefined },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 1,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.155, stat: 'power' },
          overhealBarrier: true,
        },
      ],
    },
  ],
};
export const returningSpring: BattleArt = {
  name: 'Returning Spring',
  icon,
  vfx: [
    {
      ...blossomVfx,
      attack: [nourishingPetalsVfx],
      support: [{ ...springAfterWinterVfx, size: 90, count: 1 }],
    },
  ],
  type: 'finisher',
  school: 'blossom',
  role: 'protector',
  targetting: {
    target: 'self',
    named: {
      allies: {
        target: 'selfOrAlly',
        type: 'circle',
        center: 'self',
        range: 'far',
      },
    },
  },
  castTime: 0.5,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'heal',
      targetting: 'allies',
      amount: { value: 0.885, stat: 'power' },
      overhealBarrier: true,
    },
    {
      kind: 'cleanse',
      targetting: 'allies',
      amount: { value: 5, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'allies',
      buff: returningSpringBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
