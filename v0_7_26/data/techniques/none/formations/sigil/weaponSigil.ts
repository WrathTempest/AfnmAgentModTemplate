import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import formationWeaponSigilIconAsset from '../../../../../assets/techniques/formation/FormationWeaponSigil.png';
import { metalFragment } from '../../../weapon/weapon';

const formationWeaponSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Weapon Sigil',
  icon: formationWeaponSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationWeaponSigilIconAsset,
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
          buff: metalFragment,
          amount: {
            value: 5,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stats: undefined,
};

export const formationWeaponSigil: Technique = {
  name: 'Formation: Weapon Sigil',
  realm: 'qiCondensation',
  icon: formationWeaponSigilIconAsset,
  type: ['weapon', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationWeaponSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
