import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, tall, lean build, narrow face, black hair with gray streaks, low hair bun, wooden hairpin, plain medium gray wrap dress, off-white cross-collar, cotton fabric, narrow cloth sash, fitted sleeves, straight ankle-length skirt, cloth shoes, body turned slightly sideways, arms relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericWoman6.png';
import genericWoman6AngryPose from '../../../assets/npc/genericWoman6-angry.png';
import genericWoman6BowingPose from '../../../assets/npc/genericWoman6-bowing.png';
import genericWoman6OfferingPose from '../../../assets/npc/genericWoman6-offering.png';
import genericWoman6PointingPose from '../../../assets/npc/genericWoman6-pointing.png';
import genericWoman6ShoutingPose from '../../../assets/npc/genericWoman6-shouting.png';
import genericWoman6SmilingPose from '../../../assets/npc/genericWoman6-smiling.png';
import genericWoman6StartledPose from '../../../assets/npc/genericWoman6-startled.png';
import genericWoman6SternPose from '../../../assets/npc/genericWoman6-stern.png';
import genericWoman6WorriedPose from '../../../assets/npc/genericWoman6-worried.png';
import offensiveImage from '../../../assets/npc/genericWoman6-offensive.png';
import hitImage from '../../../assets/npc/genericWoman6-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman6Portrait.png';

export const genericWoman6 = {
  name: 'genericWoman6',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericWoman6AngryPose,
    bowing: genericWoman6BowingPose,
    offering: genericWoman6OfferingPose,
    pointing: genericWoman6PointingPose,
    shouting: genericWoman6ShoutingPose,
    smiling: genericWoman6SmilingPose,
    startled: genericWoman6StartledPose,
    stern: genericWoman6SternPose,
    worried: genericWoman6WorriedPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
