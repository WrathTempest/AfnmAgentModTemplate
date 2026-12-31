import * as sharedGenericOldMan from './generic/genericOldMan';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericOldMan: Character = {
  ...sharedGenericOldMan.genericOldMan,
  gender: 'male',
  name: 'Old Man',
  allegiance: undefined,
  bio: 'An old, frail, man, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
