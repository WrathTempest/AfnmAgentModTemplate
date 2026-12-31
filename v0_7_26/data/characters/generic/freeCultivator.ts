import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, tall, muscular male, broad shoulders, square jaw, short swept-back black hair, fitted medium gray martial tunic, cross-collar, layered steel gray lamellar armor, armored bracers, broad leather belt, light gray split tabard, straight trousers, shin guards, boots, square stance, hands lowered, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/freeCultivator.png';
import freeCultivatorBowingPose from '../../../assets/npc/freeCultivator-bowing.png';
import freeCultivatorSmilingPose from '../../../assets/npc/freeCultivator-smiling.png';
import freeCultivatorStartledPose from '../../../assets/npc/freeCultivator-startled.png';
import hitImage from '../../../assets/npc/freeCultivator-hit.png';
import offensiveImage from '../../../assets/npc/freeCultivator-offensive.png';
import portraitAsset from '../../../assets/npc/freeCultivatorPortrait.png';

export const freeCultivator = {
  name: 'freeCultivator',
  isGeneric: true,
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: freeCultivatorBowingPose,
    smiling: freeCultivatorSmilingPose,
    startled: freeCultivatorStartledPose,
  },
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1.0936 },
} satisfies Character;
