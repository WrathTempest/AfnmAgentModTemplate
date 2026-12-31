import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import formationFistSigilIconAsset from '../../../../../assets/techniques/formation/FormationFistSigil.png';
import { flow } from '../../../fist/flow';

const formationFistSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Fist Sigil',
  icon: formationFistSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationFistSigilIconAsset,
    position: 'formation',
  },
  canStack: false,
  stacks: 1,
  tooltip: `Each activation of your <name>Formation</name> will grant you {buffSelf.amount} of {buffSelf.buff}.`,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'buffSelf',
          buff: flow,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stats: undefined,
};

export const formationFistSigil: Technique = {
  name: 'Formation: Fist Sigil',
  realm: 'qiCondensation',
  icon: formationFistSigilIconAsset,
  type: ['fist', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationFistSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
