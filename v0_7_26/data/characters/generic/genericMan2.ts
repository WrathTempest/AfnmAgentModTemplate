import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, tall, slender build, long face, prominent nose, long black hair, low ponytail, middle part, plain travelling clothes, light gray ankle-length open robe, medium gray inner tunic, narrow sleeves, tied cloth sash, loose gray trousers, cloth shoes, one hand tucked into sash, other arm relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericMan2.png';
import genericMan2BowingPose from '../../../assets/npc/genericMan2-bowing.png';
import genericMan2OfferingPose from '../../../assets/npc/genericMan2-offering.png';
import genericMan2PointingPose from '../../../assets/npc/genericMan2-pointing.png';
import genericMan2SadPose from '../../../assets/npc/genericMan2-sad.png';
import genericMan2SmilingPose from '../../../assets/npc/genericMan2-smiling.png';
import genericMan2StartledPose from '../../../assets/npc/genericMan2-startled.png';
import genericMan2WearyPose from '../../../assets/npc/genericMan2-weary.png';
import genericMan2WorriedPose from '../../../assets/npc/genericMan2-worried.png';
import offensiveImage from '../../../assets/npc/genericMan2-offensive.png';
import hitImage from '../../../assets/npc/genericMan2-hit.png';
import portraitAsset from '../../../assets/npc/genericMan2Portrait.png';

export const genericMan2 = {
  name: 'genericMan2',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericMan2BowingPose,
    offering: genericMan2OfferingPose,
    pointing: genericMan2PointingPose,
    sad: genericMan2SadPose,
    smiling: genericMan2SmilingPose,
    startled: genericMan2StartledPose,
    weary: genericMan2WearyPose,
    worried: genericMan2WorriedPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1.1131 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
