import * as sharedGenericWoman8 from './generic/genericWoman8';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, tall, slim build, oval face, black hair, asymmetrical bob, small silver hairpin, light gray high-collared outer robe, short layered shoulder cape, medium gray pleated skirt, round waist clasp, narrow hanging ribbons, long sleeves, restrained embroidered cuffs, one foot forward, hands relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const genericWoman8: Character = {
  ...sharedGenericWoman8.genericWoman8,
  gender: 'female',
  name: 'Woman8',
  displayName: 'Female Cultivator',
  allegiance: undefined,
  bio: 'A female cultivator, not tied to any sect or noble house.',
  condition: '0',
  definitions: [],
};
