import { genericMan5 } from './generic/genericMan5';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, broad build, thick neck, angular jaw, black hair, high topknot, short sidelocks, symmetrical shoulder armor, sleeveless medium gray knee-length coat, off-white edging, light gray inner robe, bracers, oval belt buckle, divided tabard, tall gray boots, upright stance, one hand resting on belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const genericLinNoble: Character = {
  ...genericMan5,
  gender: 'male',
  name: 'genericLinNoble',
  displayName: `Lin Family Noble`,
  allegiance: 'Noble Lin',
  bio: 'A noble male cultivator, powerful and trained for battle by his house.',
  condition: '0',
  definitions: [],
};
