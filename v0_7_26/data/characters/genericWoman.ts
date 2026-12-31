import * as sharedGenericWoman from './generic/genericWoman';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, average height, slim build, round face, black hair, chin-length bob, blunt bangs, plain cotton dress, medium gray ankle-length skirt, off-white cross-collar, narrow cloth sash, loose sleeves, light gray underskirt, cloth shoes, feet together, hands loosely clasped at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericWoman: Character = {
  ...sharedGenericWoman.genericWoman,
  gender: 'female',
  name: 'Woman',
  allegiance: undefined,
  bio: 'A woman, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
