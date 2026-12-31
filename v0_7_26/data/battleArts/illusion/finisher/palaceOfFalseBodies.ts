import { guardianReflection } from '../../summons/guardianReflection';
import { illusionVfx } from '../../../vfx/techniques/illusion';
import { shatteredReflectionVfx } from '../../../vfx/actions/shattered-reflection';
import { secondBodyVfx } from '../../../vfx/actions/second-body';
import type { BattleArt } from '../../../../types/battleArt';
import type { BattleCreation } from '../../../../types/battle';
import { guardianSlash } from '../../creations/guardianSlash';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import icon from '../../../../assets/battleArts/illusion/palaceOfFalseBodies.png';

export const palaceGuard: BattleCreation = {
  ...guardianReflection,
  reflection: {
    source: 'target',
    hits: 2,
    resourceGain: { trigger: 'damageTaken', every: 1, amount: 2 },
  },
  arts: {
    ...guardianReflection.arts,
    martial: {
      ...guardianSlash,
      name: 'Palace Intercession',
      icon,
      targetting: {
        ...guardianSlash.targetting,
        named: { original: { target: 'reflected', range: 'far', count: 1 } },
      },
      triggeredEffects: [
        {
          trigger: 'defeated',
          effects: [
            {
              kind: 'martialResource',
              targetting: 'original',
              amount: { value: 2, stat: undefined },
            },
          ],
        },
      ],
    },
  },
};

export const palaceOfFalseBodies: BattleArt = {
  name: 'Palace of False Bodies',
  icon,
  vfx: [
    {
      ...illusionVfx,
      attack: [shatteredReflectionVfx],
      support: [secondBodyVfx],
    },
  ],
  type: 'finisher',
  school: 'illusion',
  role: 'protector',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 3,
    selection: 'random',
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'summon',
      unit: palaceGuard,
      amount: { value: 1, stat: undefined },
      duration: { value: 8, stat: undefined },
      maxActive: 3,
      endsOnSourceDefeat: true,
    },
    { kind: 'barrier', amount: { value: 0.0972, stat: 'power' } },
  ],
};
