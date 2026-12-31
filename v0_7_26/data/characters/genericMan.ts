import * as sharedGenericMan from './generic/genericMan';
import { Character } from '../../types/character';
import { tr } from '../../util/translation';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, average height, lean build, narrow jaw, short black hair, messy hair, plain cotton clothes, medium gray knee-length robe, off-white inner collar, cross-collar, narrow cloth sash, loose sleeves, straight gray trousers, cloth shoes, contrapposto, holding closed folding fan at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericMan: Character = {
  ...sharedGenericMan.genericMan,
  gender: 'male',
  displayName: tr('Man', {}, 'character'),
  allegiance: undefined,
  bio: 'A man, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
