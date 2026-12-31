import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, short adult, round face, average build, black hair, single long braid over shoulder, cloth hair ribbon, plain light gray cross-collar blouse, rolled sleeves, medium gray waist apron, plain gathered skirt, cotton fabric, cloth shoes, one hand resting against apron, other arm lowered, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericWoman7.png';
import genericWoman7ExaminingPose from '../../../assets/npc/genericWoman7-examining.png';
import genericWoman7LaughingPose from '../../../assets/npc/genericWoman7-laughing.png';
import genericWoman7OfferingPose from '../../../assets/npc/genericWoman7-offering.png';
import genericWoman7PointingPose from '../../../assets/npc/genericWoman7-pointing.png';
import genericWoman7SmilingPose from '../../../assets/npc/genericWoman7-smiling.png';
import offensiveImage from '../../../assets/npc/genericWoman7-offensive.png';
import hitImage from '../../../assets/npc/genericWoman7-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman7Portrait.png';

export const genericWoman7 = {
  name: 'genericWoman7',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    examining: genericWoman7ExaminingPose,
    laughing: genericWoman7LaughingPose,
    offering: genericWoman7OfferingPose,
    pointing: genericWoman7PointingPose,
    smiling: genericWoman7SmilingPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
