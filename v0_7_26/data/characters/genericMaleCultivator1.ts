import { genericMan3 } from './generic/genericMan3';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, short adult, stocky build, round face, short mustache, shoulder-length wavy gray hair, cloth headband, plain light gray hip-length tunic, short medium gray shoulder shawl, cotton fabric, broad cloth sash, baggy gray trousers, cloth shoes, relaxed stance, one palm raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericMaleCultivator: Character = {
  ...genericMan3,
  gender: 'male',
  name: 'genericMaleCultivator',
  displayName: 'Male Cultivator',
  allegiance: undefined,
  bio: 'A male cultivator, striving to survive in the hostile world.',
  condition: '0',
  definitions: [],
};
