import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, average height, heavyset build, round jaw, thin mustache, black hair, wide-brimmed medium gray official hat, round hat emblem, straight-cut medium gray ankle-length robe, broad sleeves, light gray sleeve lining, simple belt medallion, gray boots, hands folded inside sleeves at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericMan7.png';
import genericMan7AngryPose from '../../../assets/npc/genericMan7-angry.png';
import genericMan7BowingPose from '../../../assets/npc/genericMan7-bowing.png';
import genericMan7OfferingPose from '../../../assets/npc/genericMan7-offering.png';
import genericMan7PointingPose from '../../../assets/npc/genericMan7-pointing.png';
import genericMan7ShoutingPose from '../../../assets/npc/genericMan7-shouting.png';
import genericMan7SmilingPose from '../../../assets/npc/genericMan7-smiling.png';
import genericMan7SmugPose from '../../../assets/npc/genericMan7-smug.png';
import genericMan7WearyPose from '../../../assets/npc/genericMan7-weary.png';
import genericMan7WorriedPose from '../../../assets/npc/genericMan7-worried.png';
import offensiveImage from '../../../assets/npc/genericMan7-offensive.png';
import hitImage from '../../../assets/npc/genericMan7-hit.png';
import portraitAsset from '../../../assets/npc/genericMan7Portrait.png';

export const genericMan7 = {
  name: 'genericMan7',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericMan7AngryPose,
    bowing: genericMan7BowingPose,
    offering: genericMan7OfferingPose,
    pointing: genericMan7PointingPose,
    shouting: genericMan7ShoutingPose,
    smiling: genericMan7SmilingPose,
    smug: genericMan7SmugPose,
    weary: genericMan7WearyPose,
    worried: genericMan7WorriedPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
