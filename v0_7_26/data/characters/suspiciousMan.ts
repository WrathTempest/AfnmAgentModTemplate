import { genericMan7 } from './generic/genericMan7';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, average height, heavyset build, round jaw, thin mustache, black hair, wide-brimmed medium gray official hat, round hat emblem, straight-cut medium gray ankle-length robe, broad sleeves, light gray sleeve lining, simple belt medallion, gray boots, hands folded inside sleeves at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const suspiciousMan: Character = {
  ...genericMan7,
  gender: 'male',
  name: 'Suspicious Man',
  allegiance: undefined,
  bio: 'A suspicious man, who secretly works for the Shadow Cloak and Chenmai Auction.',
  condition: '0',
  definitions: [],
};
