import { ContentCut } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types/character';
import { feiNaLiName, feiNaLiStarsStudied } from '../feiNaLiFlags';

const studyClothingName = 'Study a Garment';

/**
 * Once a season Fei Na Li will take a piece of crafted clothing off the player's hands
 * to take apart and study. The garment is consumed and she gains approval scaled by its
 * quality (0.3 per quality tier, at least 1).
 */
export const studyClothingInteraction: CustomCharacterInteractionBlock = {
  condition: '1',
  name: studyClothingName,
  tooltip: 'Hand Fei Na Li a piece of high quality crafted clothing to take apart and study.',
  icon: ContentCut,
  cooldown: 3,
  cooldownOnComplete: true,
  interaction: {
    condition: '1',
    event: [
      {
        kind: 'speech',
        character: feiNaLiName,
        text: `"If you've got a piece of clothing with real work in it to spare, let me have it. I'll take it apart down to the thread and work out how it was made. I learn more from one good garment than a month on the road."`,
      },
      {
        kind: 'studyItem',
        description:
          "Give Fei Na Li a piece of high quality crafted clothing to take apart and study. The finer its quality, the more she'll value it. This will destroy the item.",
        character: feiNaLiName,
        approvalPerQuality: 0.3,
        minApproval: 1,
        studyFlag: feiNaLiStarsStudied,
        success: [
          {
            kind: 'setCustomCooldown',
            character: feiNaLiName,
            customName: studyClothingName,
            cooldown: 3,
          },
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'examining',
            text: `She runs her fingers over the seams, then starts picking them loose, slow and careful. "There's good work in this. I can feel where the maker rushed and where they took their time. Thank you for it. I'll put what I learn to use."`,
          },
        ],
        cancel: [
          {
            kind: 'speech',
            character: feiNaLiName,
            pose: 'smiling',
            text: `"No matter. Bring me one another time, when you've a piece to spare."`,
          },
        ],
      },
    ],
  },
};
