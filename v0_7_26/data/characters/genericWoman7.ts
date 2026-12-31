import * as sharedGenericWoman7 from './generic/genericWoman7';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, short adult, round face, average build, black hair, single long braid over shoulder, cloth hair ribbon, plain light gray cross-collar blouse, rolled sleeves, medium gray waist apron, plain gathered skirt, cotton fabric, cloth shoes, one hand resting against apron, other arm lowered, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericWoman7: Character = {
  ...sharedGenericWoman7.genericWoman7,
  gender: 'female',
  name: 'Woman7',
  displayName: 'Young Woman',
  allegiance: undefined,
  bio: 'A woman, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
