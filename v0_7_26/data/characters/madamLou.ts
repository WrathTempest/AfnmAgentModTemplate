import { genericWoman6 } from './generic/genericWoman6';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, tall, lean build, narrow face, black hair with gray streaks, low hair bun, wooden hairpin, plain medium gray wrap dress, off-white cross-collar, cotton fabric, narrow cloth sash, fitted sleeves, straight ankle-length skirt, cloth shoes, body turned slightly sideways, arms relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const madamLou: Character = {
  ...genericWoman6,
  gender: 'female',
  name: 'Madam Lou',
  allegiance: undefined,
  bio: 'A woman, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
