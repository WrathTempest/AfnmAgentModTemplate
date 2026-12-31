import { formationVfx } from '../../../../vfx/techniques/formation';
//summon a temporary dude that gets added to the 'companion' army, for 5 turns, max instances of buff 5, lose a stack each round

import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import icon from '../../../../../assets/techniques/none/spectralInvocation.png';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

const invocationGuardian: Buff = {
  vfx: [formationVfx],
  name: 'Invocation Guardian',
  icon,
  canStack: false,
  stats: undefined,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  tooltip: `Deals {technique.damage.amount} damage to the target after each technique. Each activation of your <name>Formation</name> will cause the guardian to strike again, dealing an additional {triggered.damage.amount} damage immediately.`,
  combatImage: {
    image: icon,
    position: 'companion',
  },
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.9,
            stat: 'artefactpower',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const spectralInvocation: Technique = {
  name: 'Spectral Invocation',
  realm: 'qiCondensation',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: invocationGuardian,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
