import * as sharedGenericOldMan5 from './generic/genericOldMan5';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, short adult, slight build, deeply lined face, narrow cheeks, protruding ears, pointed chin, balding head, wispy gray side hair, small gray goatee, bare upper lip, plain medium gray tunic, sleeveless light gray hip-length coat, cotton fabric, loose sleeves, narrow cloth sash, baggy trousers, cloth shoes, hunched posture, hands folded at abdomen, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericOldMan5: Character = {
  ...sharedGenericOldMan5.genericOldMan5,
  gender: 'male',
  name: 'genericOldMan5',
  displayName: 'Elderly Cultivator',
  allegiance: undefined,
  bio: 'An elderly male cultivator. Known for his slyness, and his tests he holds across the realm.',
  condition: '0',
  definitions: [],
};
