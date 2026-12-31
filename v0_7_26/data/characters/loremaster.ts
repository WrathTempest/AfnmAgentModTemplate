import { genericOldMan3 } from './generic/genericOldMan3';
import { Character } from '../../types/character';

// Art prompt:1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const loremaster: Character = {
  ...genericOldMan3,
  gender: 'male',
  name: 'Loremaster',
  allegiance: undefined,
  bio: 'A master of esoteric and long forgotten lore of the land, this man is a walking library of knowledge.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'mundane',
      realmProgress: 'Early',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
};
