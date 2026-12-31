import * as sharedGenericOldMan2 from './generic/genericOldMan2';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, short adult, heavyset build, round face, full cheeks, bulbous nose, short curly gray hair, thick gray handlebar mustache, shaved chin, rounded medium gray official hat, light gray robe, short medium gray shoulder cape, wide sleeves, belt medallion, embroidered cuffs, cloth boots, one palm extended upward, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const genericOldMan2: Character = {
  ...sharedGenericOldMan2.genericOldMan2,
  gender: 'male',
  name: 'genericOldMan2',
  displayName: 'Old Man',
  allegiance: undefined,
  bio: 'An old, frail, man, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
