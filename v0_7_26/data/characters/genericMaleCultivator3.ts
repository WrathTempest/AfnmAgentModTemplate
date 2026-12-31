import { genericMan } from './generic/genericMan';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, average height, lean build, narrow jaw, short black hair, messy hair, plain cotton clothes, medium gray knee-length robe, off-white inner collar, cross-collar, narrow cloth sash, loose sleeves, straight gray trousers, cloth shoes, contrapposto, holding closed folding fan at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericMaleCultivator3: Character = {
  ...genericMan,
  gender: 'male',
  name: 'genericMaleCultivator3',
  displayName: 'Male Cultivator',
  allegiance: undefined,
  bio: 'A male cultivator, striving to survive in the hostile world.',
  condition: '0',
  definitions: [],
};
