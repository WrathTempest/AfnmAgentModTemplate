import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, short adult, stocky build, round face, short mustache, shoulder-length wavy gray hair, cloth headband, plain light gray hip-length tunic, short medium gray shoulder shawl, cotton fabric, broad cloth sash, baggy gray trousers, cloth shoes, relaxed stance, one palm raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericMan3.png';
import genericMan3AfraidPose from '../../../assets/npc/genericMan3-afraid.png';
import genericMan3AngryPose from '../../../assets/npc/genericMan3-angry.png';
import genericMan3BowingPose from '../../../assets/npc/genericMan3-bowing.png';
import genericMan3ExaminingPose from '../../../assets/npc/genericMan3-examining.png';
import genericMan3OfferingPose from '../../../assets/npc/genericMan3-offering.png';
import genericMan3PointingPose from '../../../assets/npc/genericMan3-pointing.png';
import genericMan3ShoutingPose from '../../../assets/npc/genericMan3-shouting.png';
import genericMan3SmilingPose from '../../../assets/npc/genericMan3-smiling.png';
import genericMan3SmugPose from '../../../assets/npc/genericMan3-smug.png';
import genericMan3StartledPose from '../../../assets/npc/genericMan3-startled.png';
import genericMan3SternPose from '../../../assets/npc/genericMan3-stern.png';
import genericMan3WearyPose from '../../../assets/npc/genericMan3-weary.png';
import genericMan3WorriedPose from '../../../assets/npc/genericMan3-worried.png';
import offensiveImage from '../../../assets/npc/genericMan3-offensive.png';
import hitImage from '../../../assets/npc/genericMan3-hit.png';
import portraitAsset from '../../../assets/npc/genericMan3Portrait.png';

export const genericMan3 = {
  name: 'genericMan3',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    afraid: genericMan3AfraidPose,
    angry: genericMan3AngryPose,
    bowing: genericMan3BowingPose,
    examining: genericMan3ExaminingPose,
    offering: genericMan3OfferingPose,
    pointing: genericMan3PointingPose,
    shouting: genericMan3ShoutingPose,
    smiling: genericMan3SmilingPose,
    smug: genericMan3SmugPose,
    startled: genericMan3StartledPose,
    stern: genericMan3SternPose,
    weary: genericMan3WearyPose,
    worried: genericMan3WorriedPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
