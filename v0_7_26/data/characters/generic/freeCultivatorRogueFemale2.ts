import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, mature woman, mercenary, tall, broad shoulders, muscular build, angular face, scar across cheek, salt-and-pepper hair, tight braid, faded gray padded gambeson, battered lamellar chest armor, single iron shoulder guard, leather forearm guards, fingerless gloves, practical leather belt, sheathed dao at hip, split knee-length coat hem, straight trousers, scuffed riding boots, upright stance, hands resting on belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueFemale2.png';
import freeCultivatorRogueFemale2BowingPose from '../../../assets/npc/freeCultivatorRogueFemale2-bowing.png';
import hitImage from '../../../assets/npc/freeCultivatorRogueFemale2-hit.png';
import offensiveImage from '../../../assets/npc/freeCultivatorRogueFemale2-offensive.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueFemale2Portrait.png';

export const freeCultivatorRogueFemale2 = {
  name: 'freeCultivatorRogueFemale2',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: freeCultivatorRogueFemale2BowingPose,
  },
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
} satisfies Character;
