import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, broad build, thick neck, angular jaw, black hair, high topknot, short sidelocks, symmetrical shoulder armor, sleeveless medium gray knee-length coat, off-white edging, light gray inner robe, bracers, oval belt buckle, divided tabard, tall gray boots, upright stance, one hand resting on belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericMan5.png';
import genericMan5AfraidPose from '../../../assets/npc/genericMan5-afraid.png';
import genericMan5BowingPose from '../../../assets/npc/genericMan5-bowing.png';
import genericMan5ExaminingPose from '../../../assets/npc/genericMan5-examining.png';
import genericMan5ShruggingPose from '../../../assets/npc/genericMan5-shrugging.png';
import genericMan5SmilingPose from '../../../assets/npc/genericMan5-smiling.png';
import genericMan5SternPose from '../../../assets/npc/genericMan5-stern.png';
import offensiveImage from '../../../assets/npc/genericMan5-offensive.png';
import hitImage from '../../../assets/npc/genericMan5-hit.png';
import portraitAsset from '../../../assets/npc/genericMan5Portrait.png';

export const genericMan5 = {
  name: 'genericMan5',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    afraid: genericMan5AfraidPose,
    bowing: genericMan5BowingPose,
    examining: genericMan5ExaminingPose,
    shrugging: genericMan5ShruggingPose,
    smiling: genericMan5SmilingPose,
    stern: genericMan5SternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
