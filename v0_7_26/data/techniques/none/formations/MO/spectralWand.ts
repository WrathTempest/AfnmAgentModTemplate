import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import { getToxicity } from '../../../../../util/getToxicity';
import icon from '../../../../../assets/techniques/none/spectralWand.png';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { formationPartFlag } from '../../../../items/combatConsumables/formationParts/formationFlag';
import { createUpgradeMapStepped } from '../../../mastery/createUpgradeMap';

const formationWand: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Wand',
  icon,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  canStack: false,
  stats: {
    maxtoxicity: {
      value: getToxicity('meridianOpening', 0.35),
      stat: undefined,
      upgradeKey: 'maxToxicity',
    },
  },
  stacks: 1,
};

export const spectralWand: Technique = {
  name: 'Spectral Wand',
  realm: 'meridianOpening',
  icon,
  type: 'none',
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationWand,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    maxToxicity: createUpgradeMapStepped(
      'maxToxicity',
      'empowered',
      'Increase <name>Max Toxicity</name> gained by <num>{change}</num>.',
      60,
    ),
  },
};
