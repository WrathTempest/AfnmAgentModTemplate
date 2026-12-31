import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, tall, athletic build, oval face, long straight black hair, half updo, flower hairpin, light gray fitted cross-collar robe, medium gray sash, narrow sleeves, long split skirt, lightly embroidered hem, cloth boots, upright stance, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background, holding sword, holding weapon, chinese sword, jian, straight sword, sword in right hand, visible blade, blade pointing down
import image from '../../../assets/npc/genericHeavenlySwordWoman.png';
import genericHeavenlySwordWomanPointingPose from '../../../assets/npc/genericHeavenlySwordWoman-pointing.png';
import genericHeavenlySwordWomanSternPose from '../../../assets/npc/genericHeavenlySwordWoman-stern.png';
import portraitAsset from '../../../assets/npc/genericHeavenlySwordWomanPortrait.png';

export const genericHeavenlySwordWoman = {
  name: 'genericHeavenlySwordWoman',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    pointing: genericHeavenlySwordWomanPointingPose,
    stern: genericHeavenlySwordWomanSternPose,
  },
  portrait: portraitAsset,
} satisfies Character;
