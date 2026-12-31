import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, short adult, sturdy build, round cheeks, black hair, high ponytail, cloth hair tie, plain medium gray hip-length jacket, loose sleeves, cloth frog closures, light gray inner collar, tied waist sash, knee-length split overskirt, cropped gray trousers, cloth slippers, hand on hip, open folding fan held low, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericWoman4.png';
import genericWoman4BowingPose from '../../../assets/npc/genericWoman4-bowing.png';
import genericWoman4PointingPose from '../../../assets/npc/genericWoman4-pointing.png';
import genericWoman4SmilingPose from '../../../assets/npc/genericWoman4-smiling.png';
import offensiveImage from '../../../assets/npc/genericWoman4-offensive.png';
import hitImage from '../../../assets/npc/genericWoman4-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman4Portrait.png';

export const genericWoman4 = {
  name: 'genericWoman4',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericWoman4BowingPose,
    pointing: genericWoman4PointingPose,
    smiling: genericWoman4SmilingPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
