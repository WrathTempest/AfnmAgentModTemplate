import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, average height, full figure, rounded jaw, black hair, twin side buns, small ornate hairpiece, medium gray shoulder cape, off-white trim, fitted bodice, light gray chest panel, broad layered skirt, embroidered skirt hem, wide sleeves, rectangular handbag held at side, other hand resting at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericWoman5.png';
import genericWoman5BowingPose from '../../../assets/npc/genericWoman5-bowing.png';
import genericWoman5ExaminingPose from '../../../assets/npc/genericWoman5-examining.png';
import genericWoman5PointingPose from '../../../assets/npc/genericWoman5-pointing.png';
import genericWoman5StartledPose from '../../../assets/npc/genericWoman5-startled.png';
import offensiveImage from '../../../assets/npc/genericWoman5-offensive.png';
import hitImage from '../../../assets/npc/genericWoman5-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman5Portrait.png';

export const genericWoman5 = {
  name: 'genericWoman5',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericWoman5BowingPose,
    examining: genericWoman5ExaminingPose,
    pointing: genericWoman5PointingPose,
    startled: genericWoman5StartledPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
