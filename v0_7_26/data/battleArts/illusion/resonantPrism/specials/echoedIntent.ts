import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/techniques/illusion/ConjureReflection.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { mirrorflowVfx } from '../../../../vfx/actions/mirrorflow';
import { resonantPrism } from '../resonantPrism';

export const echoedIntentBuff: BattleBuff = {
  name: 'Echoed Intent',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },
  additionalVariables: { echoes: 2 },
  targetting: { target: 'self' },
  tooltip:
    'After each of your next <num>2</num> Specials, regain {martialResource.amount.percent} of the Martial resource spent, up to {martialResource.amount.max} stacks each time.',
  triggeredEffects: [
    {
      trigger: 'specialsReleased',
      condition: {
        kind: 'condition',
        condition: 'event.martialResourceSpent > 0 && status.echoes > 0',
      },
      vfx: [{ ...illusionVfx, attack: [], support: [mirrorflowVfx] }],
      effects: [
        {
          kind: 'martialResource',
          amount: {
            value: 0.5,
            stat: undefined,
            eqn: 'event.martialResourceSpent',
            max: { value: 2, stat: undefined },
          },
        },
        {
          kind: 'setState',
          status: 'Echoed Intent',
          key: 'echoes',
          mode: 'add',
          value: { value: -1, stat: undefined },
        },
      ],
    },
    {
      trigger: 'specialsReleased',
      condition: { kind: 'condition', condition: 'status.echoes <= 0' },
      effects: [{ kind: 'removeStatus', status: 'Echoed Intent' }],
    },
  ],
};

export const echoedIntent: BattleArt = {
  name: 'Echoed Intent',
  icon,
  school: 'illusion',
  type: 'special',
  role: 'enhancer',
  vfx: [{ ...illusionVfx, attack: [], support: [mirrorflowVfx] }],
  targetting: { target: 'ally', range: 'far', count: 1, selection: 'random' },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: resonantPrism.name,
      amount: { value: 1, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: echoedIntentBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
