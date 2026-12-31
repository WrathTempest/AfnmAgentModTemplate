import { genericThug } from './generic/genericThug';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, short adult, very muscular male, thick neck, broad square jaw, bald, thick dark gray beard, bare arms, battered shoulder guard, plain leather bracers, sleeveless medium gray tunic, wide leather belt, ragged knee-length overskirt, loose gray pants, wrapped boots, low wide stance, clenched fists, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

export const thug: Character = {
  ...genericThug,
  gender: 'male',
  name: 'Thug',
  allegiance: undefined,
  bio: "A thug, looking to make a quick buck. He's not above using violence to get what he wants.",
  condition: '0',
  definitions: [],
};
