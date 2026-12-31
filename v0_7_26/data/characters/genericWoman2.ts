import { genericWoman4 } from './generic/genericWoman4';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, short adult, sturdy build, round cheeks, black hair, high ponytail, cloth hair tie, plain medium gray hip-length jacket, loose sleeves, cloth frog closures, light gray inner collar, tied waist sash, knee-length split overskirt, cropped gray trousers, cloth slippers, hand on hip, open folding fan held low, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericWoman2: Character = {
  ...genericWoman4,
  gender: 'female',
  name: 'Woman2',
  displayName: 'Woman',
  allegiance: undefined,
  bio: 'A woman, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
