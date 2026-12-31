import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, tall, muscular male, broad shoulders, square jaw, shaved sides, black hair, braided ponytail, fitted medium gray martial jacket, single shoulder guard, off-white cross-collar, cloth forearm wraps, leather belt, straight gray trousers, calf wraps, cloth boots, feet apart, clenched hands at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericMan4.png';
import offensiveImage from '../../../assets/npc/genericMan4-offensive.png';
import hitImage from '../../../assets/npc/genericMan4-hit.png';
import portraitAsset from '../../../assets/npc/genericMan4Portrait.png';

export const genericMan4 = {
  name: 'genericMan4',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1.177 },
} satisfies Character;
