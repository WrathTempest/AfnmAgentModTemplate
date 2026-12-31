import * as sharedGenericAlchemistGirl from './generic/genericAlchemistGirl';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, short adult, average build, round face, black hair, blunt bangs, twin hair buns, light gray hair ribbons, plain medium gray cross-collar blouse, light gray pleated skirt, cotton fabric, short work apron, cloth waist sash, fitted sleeves, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericAlchemistGirl: Character = {
  ...sharedGenericAlchemistGirl.genericAlchemistGirl,
  gender: 'female',
  name: 'Female Alchemist',
  allegiance: undefined,
  bio: 'A female alchemist. Brilliant, but learning quickly the expenses of a free alchemist.',
  condition: '0',
  definitions: [],
};
