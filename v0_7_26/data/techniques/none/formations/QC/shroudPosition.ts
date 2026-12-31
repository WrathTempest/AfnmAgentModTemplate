//requires 4 formation parts - reduce power by 35% for 1 round and increase your defense by 20% for 1 round - doesn't stack

import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/shroudedPosition.png';

const obscuredVision: Buff = {
  name: 'Obscured Vision',
  icon,
  canStack: false,
  stats: {
    weakness: {
      value: 35,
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

const shroudedPosition: Buff = {
  name: 'Shrouded Position',
  icon,
  canStack: false,
  stats: {
    protection: {
      value: 20,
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

export const shroudPosition: Technique = {
  name: 'Shroud Position',
  realm: 'qiCondensation',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Gain {buffSelf.amount} of {buffSelf.buff} if you have at least <num>4</num> <name>Formation Parts</name> in your <name>Formation</name>.<br>Inflict <num>1</num> stack of <name>Obscured Vision</name> if you have at least <num>4</num> <name>Formation Parts</name> in your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 4`,
      },
      buff: shroudedPosition,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 4`,
      },
      buff: obscuredVision,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
