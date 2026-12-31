import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, older man, mercenary, tall, lean build, weathered face, hooked nose, gray stubble, long gray hair, low ponytail, frayed cloth headband, faded medium gray knee-length coat, patched coat, rough linen inner tunic, mismatched leather shoulder guards, cloth forearm wraps, worn leather belt, belt pouches, sheathed dao at hip, loose trousers, scuffed boots, relaxed slouch, thumb hooked into belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueMale1.png';
import hitImage from '../../../assets/npc/freeCultivatorRogueMale1-hit.png';
import offensiveImage from '../../../assets/npc/freeCultivatorRogueMale1-offensive.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueMale1Portrait.png';

export const freeCultivatorRogueMale1 = {
  name: 'freeCultivatorRogueMale1',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
} satisfies Character;
