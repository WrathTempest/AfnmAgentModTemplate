import { genericWoman3 } from './generic/genericWoman3';
import { genericWoman6 } from './generic/genericWoman6';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, tall, slender build, angular face, black hair, very high hair bun, long sidelocks, small hair ornament, medium gray halter top, bare midriff, light gray open outer robe, long hanging sleeves, delicate waist chain, long narrow split skirt, pale slippers, weight on one leg, one hand lightly raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, tall, lean build, narrow face, black hair with gray streaks, low hair bun, wooden hairpin, plain medium gray wrap dress, off-white cross-collar, cotton fabric, narrow cloth sash, fitted sleeves, straight ankle-length skirt, cloth shoes, body turned slightly sideways, arms relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericFemaleCultivator: Character = {
  ...genericWoman3,
  gender: 'female',
  name: 'Female Cultivator',
  allegiance: undefined,
  bio: 'A female cultivator, striving to survive in the hostile world.',
  condition: '0',
  definitions: [],
};

export const genericFemaleCultivator2: Character = {
  ...genericWoman6,
  gender: 'female',
  name: 'genericFemaleCultivator2',
  displayName: 'Female Cultivator',
  allegiance: undefined,
  bio: 'A female cultivator, striving to survive in the hostile world.',
  condition: '0',
  definitions: [],
};
