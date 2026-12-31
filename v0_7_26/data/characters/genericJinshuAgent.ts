import { genericMan6 } from './generic/genericMan6';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, short adult, slim build, pointed chin, short spiky black hair, plain light gray waist-length jacket, rolled sleeves, medium gray undershirt, narrow cloth sash, loose gray trousers, ankle wraps, cloth shoes, weight on one leg, hands behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericJinshuAgent: Character = {
  ...genericMan6,
  gender: 'male',
  name: 'genericJinshuAgent',
  displayName: 'Jinshu Agent',
  allegiance: 'Noble Jinshu',
  bio: 'A man in dark robes bearing the weapon-pattern stitching of House Jinshu. His features are unremarkable by design.',
  condition: '0',
  definitions: [],
};
