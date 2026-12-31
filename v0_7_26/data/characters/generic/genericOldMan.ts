import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericOldMan.png';
import genericOldManAngryPose from '../../../assets/npc/genericOldMan-angry.png';
import genericOldManBowingPose from '../../../assets/npc/genericOldMan-bowing.png';
import genericOldManExaminingPose from '../../../assets/npc/genericOldMan-examining.png';
import genericOldManPointingPose from '../../../assets/npc/genericOldMan-pointing.png';
import genericOldManShoutingPose from '../../../assets/npc/genericOldMan-shouting.png';
import genericOldManShruggingPose from '../../../assets/npc/genericOldMan-shrugging.png';
import genericOldManSmilingPose from '../../../assets/npc/genericOldMan-smiling.png';
import genericOldManSmugPose from '../../../assets/npc/genericOldMan-smug.png';
import genericOldManStartledPose from '../../../assets/npc/genericOldMan-startled.png';
import genericOldManSternPose from '../../../assets/npc/genericOldMan-stern.png';
import genericOldManWorriedPose from '../../../assets/npc/genericOldMan-worried.png';
import portraitAsset from '../../../assets/npc/genericOldManPortrait.png';

export const genericOldMan = {
  name: 'genericOldMan',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericOldManAngryPose,
    bowing: genericOldManBowingPose,
    examining: genericOldManExaminingPose,
    pointing: genericOldManPointingPose,
    shouting: genericOldManShoutingPose,
    shrugging: genericOldManShruggingPose,
    smiling: genericOldManSmilingPose,
    smug: genericOldManSmugPose,
    startled: genericOldManStartledPose,
    stern: genericOldManSternPose,
    worried: genericOldManWorriedPose,
  },
  portrait: portraitAsset,
} satisfies Character;
