//requires 2 formation parts - add defense 10% (no scaling) for 2 turns - max instances of 5 - remove 1 every rounds

import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/invokeResonance.png';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

const invokedResonance: Buff = {
  name: 'Invoked Resonance',
  icon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 50,
        stat: undefined,
      },
    },
    itemEffectiveness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 25,
        stat: undefined,
      },
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const invokeResonance: Technique = {
  name: 'Invoke Resonance',
  realm: 'qiCondensation',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Gain {buffSelf.amount} of {buffSelf.buff} if you have at least <num>2</num> <name>Formation Parts</name> in your <name>Formation</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 2`,
      },
      buff: invokedResonance,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', invokedResonance.name, 1),
  },
};
