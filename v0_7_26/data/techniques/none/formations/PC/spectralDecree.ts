import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import icon from '../../../../../assets/techniques/none/spectralDecree.png';

const decreeCounter: Buff = {
  name: 'Decree Bestowal',
  icon,
  canStack: true,
  maxStacks: 15,
  stats: {
    critchance: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 15,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const formationDecree: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Decree',
  icon,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  canStack: false,
  stats: undefined,
  tooltip: `Each time you activate your <name>Formation</name>, add {buffSelf.amount} of {buffSelf.buff}.`,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: decreeCounter,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const spectralDecree: Technique = {
  name: 'Spectral Decree',
  realm: 'pillarCreation',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationDecree,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
