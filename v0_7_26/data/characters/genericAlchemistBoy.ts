import * as sharedGenericAlchemistBoy from './generic/genericAlchemistBoy';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, tall, lanky build, narrow face, black hair, messy short ponytail, plain high collar, medium gray knee-length working robe, light gray inner tunic, cotton fabric, cloth frog closures, tied waist sash, rolled sleeves, light gray waist apron, cloth shoes, one hand holding opposite wrist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericAlchemistBoy: Character = {
  ...sharedGenericAlchemistBoy.genericAlchemistBoy,
  gender: 'male',
  name: 'Male Alchemist',
  allegiance: undefined,
  bio: 'A male alchemist. Brilliant, but learning quickly the expenses of a free alchemist.',
  condition: '0',
  definitions: [],
};
