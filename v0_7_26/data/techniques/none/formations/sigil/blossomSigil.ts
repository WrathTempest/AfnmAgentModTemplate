import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import formationBlossomSigilIconAsset from '../../../../../assets/techniques/formation/FormationBlossomSigil.png';
import { rot } from '../../../blossom/blossom';

const formationBlossomSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Blossom Sigil',
  icon: formationBlossomSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationBlossomSigilIconAsset,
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
          buff: rot,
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

export const formationBlossomSigil: Technique = {
  name: 'Formation: Blossom Sigil',
  realm: 'qiCondensation',
  icon: formationBlossomSigilIconAsset,
  type: ['blossom', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationBlossomSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
