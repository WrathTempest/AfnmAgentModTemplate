import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, short adult, slim build, pointed chin, short spiky black hair, plain light gray waist-length jacket, rolled sleeves, medium gray undershirt, narrow cloth sash, loose gray trousers, ankle wraps, cloth shoes, weight on one leg, hands behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericMan6.png';
import genericMan6OfferingPose from '../../../assets/npc/genericMan6-offering.png';
import genericMan6SternPose from '../../../assets/npc/genericMan6-stern.png';
import offensiveImage from '../../../assets/npc/genericMan6-offensive.png';
import hitImage from '../../../assets/npc/genericMan6-hit.png';
import portraitAsset from '../../../assets/npc/genericMan6Portrait.png';

export const genericMan6 = {
  name: 'genericMan6',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    offering: genericMan6OfferingPose,
    stern: genericMan6SternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
