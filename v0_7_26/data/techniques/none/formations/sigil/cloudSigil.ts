import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import formationCloudSigilIconAsset from '../../../../../assets/techniques/formation/FormationCloudSigil.png';
import { clouds } from '../../../cloud/cloud';

const formationCloudSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Cloud Sigil',
  icon: formationCloudSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationCloudSigilIconAsset,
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
          buff: clouds,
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

export const formationCloudSigil: Technique = {
  name: 'Formation: Cloud Sigil',
  realm: 'qiCondensation',
  icon: formationCloudSigilIconAsset,
  type: ['cloud', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationCloudSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
