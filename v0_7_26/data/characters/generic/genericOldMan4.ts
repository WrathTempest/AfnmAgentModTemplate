import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, tall, broad muscular build, thick neck, broad square jaw, flattened nose, bald head, dark gray stubble, close-cropped gray sideburns, pointed shoulder armor, light gray cross-collar robe, sleeveless medium gray coat, bracers, wide belt, round belt seal, loose trousers, cloth shoes, prayer beads hanging from one hand, feet apart, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericOldMan4.png';
import genericOldMan4BowingPose from '../../../assets/npc/genericOldMan4-bowing.png';
import genericOldMan4ShoutingPose from '../../../assets/npc/genericOldMan4-shouting.png';
import genericOldMan4SmilingPose from '../../../assets/npc/genericOldMan4-smiling.png';
import genericOldMan4StartledPose from '../../../assets/npc/genericOldMan4-startled.png';
import genericOldMan4SternPose from '../../../assets/npc/genericOldMan4-stern.png';
import offensiveImage from '../../../assets/npc/genericOldMan4-offensive.png';
import hitImage from '../../../assets/npc/genericOldMan4-hit.png';
import portraitAsset from '../../../assets/npc/genericOldMan4Portrait.png';

export const genericOldMan4 = {
  name: 'genericOldMan4',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericOldMan4BowingPose,
    shouting: genericOldMan4ShoutingPose,
    smiling: genericOldMan4SmilingPose,
    startled: genericOldMan4StartledPose,
    stern: genericOldMan4SternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
