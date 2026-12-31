import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, mature woman, tall, full figure, long face, silver hair, high braided bun, silver hairpin, medium gray floor-length gown, light gray open outer robe, broad sculpted shoulder panels, wide hanging sleeves, embroidered waistband, straight layered skirt, upright formal posture, hands clasped at chest, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericWoman2.png';
import offensiveImage from '../../../assets/npc/genericWoman2-offensive.png';
import hitImage from '../../../assets/npc/genericWoman2-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman2Portrait.png';

export const genericWoman2 = {
  name: 'genericWoman2',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
