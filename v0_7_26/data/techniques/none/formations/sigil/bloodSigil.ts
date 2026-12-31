import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { bloodReservoir } from '../../../blood/blood';
import formationBloodSigilIconAsset from '../../../../../assets/techniques/formation/FormationBloodSigil.png';

const formationBloodSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Blood Sigil',
  icon: formationBloodSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationBloodSigilIconAsset,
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
          buff: bloodReservoir,
          amount: {
            value: 3,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stats: undefined,
};

export const formationBloodSigil: Technique = {
  name: 'Formation: Blood Sigil',
  realm: 'qiCondensation',
  icon: formationBloodSigilIconAsset,
  type: ['blood', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationBloodSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
