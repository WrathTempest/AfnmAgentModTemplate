//requires at least 1 formation part - gain barrier based off formation parts count

import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/invokeOrder.png';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

const orderBuff: Buff = {
  name: 'Invoked Order',
  icon,
  canStack: false,
  stats: undefined,
  maxStacks: 1,
  additionalTooltip: 'This buff scales with <name>Artefact power</name>.',
  beforeTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.15,
        stat: 'artefactpower',
        scaling: formationPartFlag,
        upgradeKey: 'basePower',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

export const invokeOrder: Technique = {
  name: 'Invoke Order',
  realm: 'meridianOpening',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Gain {buffSelf.buff} if you have at least <num>1</num> <name>Formation Part</name> in your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(formationPartFlag)} >= 1`,
      },
      buff: orderBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('basePower', 'resplendent'),
  },
};
