import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, tall, slim build, oval face, black hair, asymmetrical bob, small silver hairpin, light gray high-collared outer robe, short layered shoulder cape, medium gray pleated skirt, round waist clasp, narrow hanging ribbons, long sleeves, restrained embroidered cuffs, one foot forward, hands relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericWoman8.png';
import genericWoman8ExaminingPose from '../../../assets/npc/genericWoman8-examining.png';
import genericWoman8PointingPose from '../../../assets/npc/genericWoman8-pointing.png';
import genericWoman8SmilingPose from '../../../assets/npc/genericWoman8-smiling.png';
import genericWoman8SmugPose from '../../../assets/npc/genericWoman8-smug.png';
import genericWoman8SternPose from '../../../assets/npc/genericWoman8-stern.png';
import offensiveImage from '../../../assets/npc/genericWoman8-offensive.png';
import hitImage from '../../../assets/npc/genericWoman8-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman8Portrait.png';

export const genericWoman8 = {
  name: 'genericWoman8',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    examining: genericWoman8ExaminingPose,
    pointing: genericWoman8PointingPose,
    smiling: genericWoman8SmilingPose,
    smug: genericWoman8SmugPose,
    stern: genericWoman8SternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
