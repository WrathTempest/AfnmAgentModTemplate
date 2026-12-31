import * as sharedGenericYoungGirl from './generic/genericYoungGirl';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural child proportions, proportionate head, child, small build, round cheeks, black hair, short bob, uneven bangs, small cloth hair ribbon, plain light gray blouse, medium gray pinafore dress, cotton fabric, tied waist sash, loose sleeves, calf-length skirt, small cloth shoes, feet close together, holding skirt edge, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

export const genericYoungGirl: Character = {
  ...sharedGenericYoungGirl.genericYoungGirl,
  gender: 'female',
  name: 'Little Girl',
  allegiance: undefined,
  bio: 'A scared little girl. Terrified but brave in the face of the brutal world.',
  condition: '0',
  definitions: [],
};
