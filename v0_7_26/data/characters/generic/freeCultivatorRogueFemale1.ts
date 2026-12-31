import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, smuggler, short adult, sturdy build, round face, scar on chin, shoulder-length dark gray hair, uneven hair ends, cloth headband, patched medium gray hip-length jacket, rolled sleeves, coarse light gray shirt, worn cloth sash, leather belt pouches, small shoulder satchel, sheathed knife at belt, loose gray trousers, cloth ankle wraps, worn boots, one hand resting on satchel strap, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueFemale1.png';
import freeCultivatorRogueFemale1OfferingPose from '../../../assets/npc/freeCultivatorRogueFemale1-offering.png';
import freeCultivatorRogueFemale1SmilingPose from '../../../assets/npc/freeCultivatorRogueFemale1-smiling.png';
import freeCultivatorRogueFemale1WorriedPose from '../../../assets/npc/freeCultivatorRogueFemale1-worried.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueFemale1Portrait.png';
import freeCultivatorRogueFemale1OffensiveImageAsset from '../../../assets/npc/freeCultivatorRogueFemale1-offensive.png';
import freeCultivatorRogueFemale1HitImageAsset from '../../../assets/npc/freeCultivatorRogueFemale1-hit.png';

export const freeCultivatorRogueFemale1 = {
  name: 'freeCultivatorRogueFemale1',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    offering: freeCultivatorRogueFemale1OfferingPose,
    smiling: freeCultivatorRogueFemale1SmilingPose,
    worried: freeCultivatorRogueFemale1WorriedPose,
  },
  hitImage: { image: freeCultivatorRogueFemale1HitImageAsset, scale: 1 },
  offensiveImage: { image: freeCultivatorRogueFemale1OffensiveImageAsset, scale: 1 },
  portrait: portraitAsset,
} satisfies Character;
