import { tr } from '../../../util/translation';
import { Quest } from '../../../types';
import { needleFairyName } from '../../characters/characterNames';
import { firstElderName } from '../../characters/firstElder';
import { needleFairyForgingGuidanceUnlocked } from '../../flags/unlockFlags';
import { secondMountainName } from '../../locations/locationNames';
import { needleFairyUnlocked } from '../questFlags';

export const fairyGuidance: Quest = {
  name: 'Detached Elder',
  description: tr(
    'The {char_firstElder} has advised you speak to the Second Elder, {char_needleFairy}, for guidance on your breakthrough.',
    { char_firstElder: firstElderName, char_needleFairy: needleFairyName },
  ),
  category: 'breakthrough',
  steps: [
    {
      kind: 'condition',
      completionCondition: `${needleFairyUnlocked} == 1`,
      hint: tr('Head to the {loc_secondMountain} and introduce yourself to the Second Elder.', {
        loc_secondMountain: secondMountainName,
      }),
    },
    {
      kind: 'condition',
      completionCondition: `${needleFairyForgingGuidanceUnlocked} == 1`,
      hint: tr('Speak to the {char_needleFairy} for advice on your breakthrough.', {
        char_needleFairy: needleFairyName,
      }),
    },
  ],
  failureCondition: `realm > 1`,
  rewards: [],
};
