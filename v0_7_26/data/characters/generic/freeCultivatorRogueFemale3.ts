import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, outlaw, tall, lean build, narrow face, crooked smile, short black hair, messy side part, small plain hoop earring, ragged short shoulder shawl, medium gray fitted cross-collar tunic, light gray undershirt, narrow sleeves, patched cloth wrist wraps, rope belt, hanging coin pouch, sheathed dagger at hip, loose cropped trousers, calf wraps, soft cloth shoes, weight on one leg, one hand loosely extended, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, worn fabric, visible stitching, scuffed leather, simple background, white background
import image from '../../../assets/npc/freeCultivatorRogueFemale3.png';
import freeCultivatorRogueFemale3AfraidPose from '../../../assets/npc/freeCultivatorRogueFemale3-afraid.png';
import freeCultivatorRogueFemale3LaughingPose from '../../../assets/npc/freeCultivatorRogueFemale3-laughing.png';
import freeCultivatorRogueFemale3SternPose from '../../../assets/npc/freeCultivatorRogueFemale3-stern.png';
import portraitAsset from '../../../assets/npc/freeCultivatorRogueFemale3Portrait.png';
import freeCultivatorRogueFemale3OffensiveImageAsset from '../../../assets/npc/freeCultivatorRogueFemale3-offensive.png';
import freeCultivatorRogueFemale3HitImageAsset from '../../../assets/npc/freeCultivatorRogueFemale3-hit.png';

export const freeCultivatorRogueFemale3 = {
  name: 'freeCultivatorRogueFemale3',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    afraid: freeCultivatorRogueFemale3AfraidPose,
    laughing: freeCultivatorRogueFemale3LaughingPose,
    stern: freeCultivatorRogueFemale3SternPose,
  },
  hitImage: { image: freeCultivatorRogueFemale3HitImageAsset, scale: 1 },
  offensiveImage: { image: freeCultivatorRogueFemale3OffensiveImageAsset, scale: 1 },
  portrait: portraitAsset,
} satisfies Character;
