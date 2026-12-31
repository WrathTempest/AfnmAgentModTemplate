import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, bandit, tall, wiry build, narrow face, thin mustache, uneven short black hair, cloth neck scarf, faded light gray short jacket, asymmetrical jacket fastening, patched elbows, medium gray undershirt, narrow sleeves, cloth sash, small leather pouches, sheathed short sword at waist, fitted trousers, cloth leg wraps, soft worn boots, body turned sideways, one hand tucked into sash, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueMale3.png';
import freeCultivatorRogueMale3SmilingPose from '../../../assets/npc/freeCultivatorRogueMale3-smiling.png';
import freeCultivatorRogueMale3WorriedPose from '../../../assets/npc/freeCultivatorRogueMale3-worried.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueMale3Portrait.png';
import freeCultivatorRogueMale3OffensiveImageAsset from '../../../assets/npc/freeCultivatorRogueMale3-offensive.png';
import freeCultivatorRogueMale3HitImageAsset from '../../../assets/npc/freeCultivatorRogueMale3-hit.png';

export const freeCultivatorRogueMale3 = {
  name: 'freeCultivatorRogueMale3',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    smiling: freeCultivatorRogueMale3SmilingPose,
    worried: freeCultivatorRogueMale3WorriedPose,
  },
  hitImage: { image: freeCultivatorRogueMale3HitImageAsset, scale: 1 },
  offensiveImage: { image: freeCultivatorRogueMale3OffensiveImageAsset, scale: 1.0728 },
  portrait: portraitAsset,
} satisfies Character;
