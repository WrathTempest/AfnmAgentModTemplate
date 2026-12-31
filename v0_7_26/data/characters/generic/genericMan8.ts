import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, tall, lean muscular build, long angular face, stubble, swept-back shoulder-length dark gray hair, light gray sleeveless outer coat, medium gray cross-collar robe, asymmetrical shoulder guard, broad sash, long split coat tails, fitted trousers, plain gray boots, body turned slightly sideways, one hand extended, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericMan8.png';
import offensiveImage from '../../../assets/npc/genericMan8-offensive.png';
import hitImage from '../../../assets/npc/genericMan8-hit.png';
import portraitAsset from '../../../assets/npc/genericMan8Portrait.png';

export const genericMan8 = {
  name: 'genericMan8',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
