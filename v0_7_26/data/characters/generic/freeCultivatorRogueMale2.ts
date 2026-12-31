import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, criminal enforcer, short adult, broad muscular build, thick neck, broken nose, scar across cheek, short dark beard, shaved head, sleeveless gray padded vest, bare arms, battered iron shoulder guard, leather bracers, bandaged knuckles, wide utility belt, heavy belt buckle, baggy gray trousers, calf wraps, heavy worn boots, feet apart, clenched fists at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueMale2.png';
import freeCultivatorRogueMale2BowingPose from '../../../assets/npc/freeCultivatorRogueMale2-bowing.png';
import freeCultivatorRogueMale2SmilingPose from '../../../assets/npc/freeCultivatorRogueMale2-smiling.png';
import freeCultivatorRogueMale2WorriedPose from '../../../assets/npc/freeCultivatorRogueMale2-worried.png';
import hitImage from '../../../assets/npc/freeCultivatorRogueMale2-hit.png';
import offensiveImage from '../../../assets/npc/freeCultivatorRogueMale2-offensive.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueMale2Portrait.png';

export const freeCultivatorRogueMale2 = {
  name: 'freeCultivatorRogueMale2',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: freeCultivatorRogueMale2BowingPose,
    smiling: freeCultivatorRogueMale2SmilingPose,
    worried: freeCultivatorRogueMale2WorriedPose,
  },
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
} satisfies Character;
