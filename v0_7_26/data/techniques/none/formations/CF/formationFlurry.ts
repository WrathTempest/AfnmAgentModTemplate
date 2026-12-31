//require 9 formation parts - increase power by 50% and item effectiveness 25% for 1 round - opener

import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/formationFury.png';

const flurryBuff: Buff = {
  name: 'Flurry Empowerment',
  icon,
  canStack: false,
  tooltip: `Removed at the end of the round.`,
  stats: {
    artefactpower: {
      value: 0.5,
      stat: 'artefactpower',
    },
    itemEffectiveness: {
      value: 25,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const formationFlurry: Technique = {
  name: 'Formation Flurry',
  realm: 'coreFormation',
  icon,
  type: 'none',
  noneType: 'Formation',
  stanceRestriction: 'opener',
  tooltip: `Gain {buffSelf.amount} of {buffSelf.buff} if you have at least <num>9</num> <name>Formation Parts</name> in your <name>Formation</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 9`,
      },
      buff: flurryBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
