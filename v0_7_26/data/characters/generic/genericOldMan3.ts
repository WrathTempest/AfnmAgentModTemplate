import { Character } from '../../../types/character';
// Art prompt:1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericOldMan3.png';
import genericOldMan3BowingPose from '../../../assets/npc/genericOldMan3-bowing.png';
import genericOldMan3ExaminingPose from '../../../assets/npc/genericOldMan3-examining.png';
import genericOldMan3LaughingPose from '../../../assets/npc/genericOldMan3-laughing.png';
import genericOldMan3PointingPose from '../../../assets/npc/genericOldMan3-pointing.png';
import genericOldMan3ShoutingPose from '../../../assets/npc/genericOldMan3-shouting.png';
import genericOldMan3SmilingPose from '../../../assets/npc/genericOldMan3-smiling.png';
import genericOldMan3StartledPose from '../../../assets/npc/genericOldMan3-startled.png';
import genericOldMan3SternPose from '../../../assets/npc/genericOldMan3-stern.png';
import genericOldMan3ThoughtfulPose from '../../../assets/npc/genericOldMan3-thoughtful.png';
import genericOldMan3WearyPose from '../../../assets/npc/genericOldMan3-weary.png';
import portraitAsset from '../../../assets/npc/genericOldMan3Portrait.png';

export const genericOldMan3 = {
  name: 'genericOldMan3',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericOldMan3BowingPose,
    examining: genericOldMan3ExaminingPose,
    laughing: genericOldMan3LaughingPose,
    pointing: genericOldMan3PointingPose,
    shouting: genericOldMan3ShoutingPose,
    smiling: genericOldMan3SmilingPose,
    startled: genericOldMan3StartledPose,
    stern: genericOldMan3SternPose,
    thoughtful: genericOldMan3ThoughtfulPose,
    weary: genericOldMan3WearyPose,
  },
  portrait: portraitAsset,
} satisfies Character;
