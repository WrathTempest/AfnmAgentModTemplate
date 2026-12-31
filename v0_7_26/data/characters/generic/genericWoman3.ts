import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, tall, slender build, angular face, black hair, very high hair bun, long sidelocks, small hair ornament, medium gray halter top, bare midriff, light gray open outer robe, long hanging sleeves, delicate waist chain, long narrow split skirt, pale slippers, weight on one leg, one hand lightly raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericWoman3.png';
import genericWoman3ExaminingPose from '../../../assets/npc/genericWoman3-examining.png';
import genericWoman3OfferingPose from '../../../assets/npc/genericWoman3-offering.png';
import genericWoman3PointingPose from '../../../assets/npc/genericWoman3-pointing.png';
import genericWoman3ShoutingPose from '../../../assets/npc/genericWoman3-shouting.png';
import genericWoman3SmilingPose from '../../../assets/npc/genericWoman3-smiling.png';
import genericWoman3SmugPose from '../../../assets/npc/genericWoman3-smug.png';
import genericWoman3StartledPose from '../../../assets/npc/genericWoman3-startled.png';
import genericWoman3SternPose from '../../../assets/npc/genericWoman3-stern.png';
import genericWoman3WearyPose from '../../../assets/npc/genericWoman3-weary.png';
import genericWoman3WorriedPose from '../../../assets/npc/genericWoman3-worried.png';
import offensiveImage from '../../../assets/npc/genericWoman3-offensive.png';
import hitImage from '../../../assets/npc/genericWoman3-hit.png';
import portraitAsset from '../../../assets/npc/genericWoman3Portrait.png';

export const genericWoman3 = {
  name: 'genericWoman3',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    examining: genericWoman3ExaminingPose,
    offering: genericWoman3OfferingPose,
    pointing: genericWoman3PointingPose,
    shouting: genericWoman3ShoutingPose,
    smiling: genericWoman3SmilingPose,
    smug: genericWoman3SmugPose,
    startled: genericWoman3StartledPose,
    stern: genericWoman3SternPose,
    weary: genericWoman3WearyPose,
    worried: genericWoman3WorriedPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
