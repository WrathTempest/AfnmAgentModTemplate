import { genericWoman5 } from './generic/genericWoman5';
import { Character } from '../../types';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, average height, full figure, rounded jaw, black hair, twin side buns, small ornate hairpiece, medium gray shoulder cape, off-white trim, fitted bodice, light gray chest panel, broad layered skirt, embroidered skirt hem, wide sleeves, rectangular handbag held at side, other hand resting at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const pavilionHost: Character = {
  ...genericWoman5,
  gender: 'female',
  name: 'Pavilion Host',
  allegiance: 'Celestial Jade Pavilion',
  bio: '',
  condition: '0',
  definitions: [],
};
