import { battleFistVfx } from '../../../vfx/techniques/battle-fist';
import { goldenImpactVfx } from '../../../vfx/actions/golden-impact';
import { goldenGuardVfx } from '../../../vfx/actions/golden-guard';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fist/unbrokenBody.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const goldenGuardianBuff: BattleBuff = {
  name: 'Golden Guardian',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 6, stat: undefined },
  stats: { damageReduction: { value: 25.9, stat: undefined } },
  tooltip:
    'Each time you take a hit, deal {damage.amount.percent} of the damage taken back to the attacker.',
  targetting: {
    target: 'self',
    named: { attacker: { target: 'attacker', range: 'far', count: 1 } },
  },
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      effects: [
        {
          kind: 'damage',
          targetting: 'attacker',
          amount: { value: 0.202, stat: undefined, eqn: 'event.amount' },
        },
      ],
    },
  ],
};
export const goldenGuardian: BattleArt = {
  name: 'Golden Guardian',
  icon,
  vfx: [
    {
      ...battleFistVfx,
      attack: [{ ...goldenImpactVfx, name: 'Guardian Reprisal', size: 64 }],
      support: [{ ...goldenGuardVfx, size: 78 }],
    },
  ],
  type: 'finisher',
  school: 'fist',
  role: 'protector',
  targetting: {
    target: 'self',
    named: {
      allies: {
        target: 'ally',
        type: 'circle',
        center: 'self',
        range: 'close',
      },
    },
  },
  castTime: 0.5,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'barrier', amount: { value: 2.31, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: goldenGuardianBuff,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'intercept',
      targetting: 'allies',
      interceptor: 'caster',
      guardRange: 'close',
      percent: { value: 37.5, stat: undefined },
      budget: { value: 5.76, stat: 'power' },
      duration: { value: 6, stat: undefined },
    },
  ],
};
