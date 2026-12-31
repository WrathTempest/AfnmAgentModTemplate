import { flag } from '../../../../util/flag';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/fate/countedSentence.png';
import { fateVfx } from '../../../vfx/techniques/fate';
import { boundBurdenVfx } from '../../../vfx/actions/bound-burden';
import { foreboding } from './foreboding';

export const tormentingOmenStatus: BattleBuff = {
  name: 'Tormenting Omen',
  icon,
  canStack: false,
  duration: { value: 4, stat: undefined },
  additionalVariables: { damage: 0 },
  targetting: { target: 'self' },
  tooltip:
    "Every <num>1s</num>, deal {damage.amount} damage plus {[1].amount.percent} of the cursed enemy's damage dealt since the previous tick, up to {[1].amount.max} extra damage per tick.",
  triggeredEffects: [
    {
      trigger: 'damageDealt',
      condition: {
        kind: 'condition',
        condition: 'event.hostile == 1 && event.amount > 0',
      },
      effects: [
        {
          kind: 'setState',
          status: 'Tormenting Omen',
          key: 'damage',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'event.amount' },
        },
      ],
    },
  ],
  intervalEffects: [
    {
      interval: 1,
      effects: [
        { kind: 'damage', amount: { value: 0.662, stat: 'power' } },
        {
          kind: 'damage',
          amount: {
            value: 0.441,
            stat: undefined,
            eqn: 'status.damage',
            max: { value: 0.5, stat: 'power' },
          },
        },
        {
          kind: 'setState',
          status: 'Tormenting Omen',
          key: 'damage',
          value: { value: 0, stat: undefined },
        },
      ],
    },
  ],
};

export const tormentingOmen: BattleArt = {
  name: 'Tormenting Omen',
  icon,
  school: 'fate',
  type: 'special',
  role: 'striker',
  vfx: [{ ...fateVfx, attack: [boundBurdenVfx], support: fateVfx.support }],
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'power' },
    condition: {
      kind: 'condition',
      condition: `target.sourceStatuses.${flag(tormentingOmenStatus.name)} <= 0`,
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: foreboding.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: tormentingOmenStatus,
      amount: { value: 1, stat: undefined },
    },
  ],
};
