import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, short adult, slight build, deeply lined face, narrow cheeks, protruding ears, pointed chin, balding head, wispy gray side hair, small gray goatee, bare upper lip, plain medium gray tunic, sleeveless light gray hip-length coat, cotton fabric, loose sleeves, narrow cloth sash, baggy trousers, cloth shoes, hunched posture, hands folded at abdomen, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericOldMan5.png';
import genericOldMan5AngryPose from '../../../assets/npc/genericOldMan5-angry.png';
import genericOldMan5ExaminingPose from '../../../assets/npc/genericOldMan5-examining.png';
import genericOldMan5OfferingPose from '../../../assets/npc/genericOldMan5-offering.png';
import genericOldMan5PointingPose from '../../../assets/npc/genericOldMan5-pointing.png';
import genericOldMan5ShruggingPose from '../../../assets/npc/genericOldMan5-shrugging.png';
import genericOldMan5SmilingPose from '../../../assets/npc/genericOldMan5-smiling.png';
import genericOldMan5WorriedPose from '../../../assets/npc/genericOldMan5-worried.png';
import portraitAsset from '../../../assets/npc/genericOldMan5Portrait.png';

export const genericOldMan5 = {
  name: 'genericOldMan5',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericOldMan5AngryPose,
    examining: genericOldMan5ExaminingPose,
    offering: genericOldMan5OfferingPose,
    pointing: genericOldMan5PointingPose,
    shrugging: genericOldMan5ShruggingPose,
    smiling: genericOldMan5SmilingPose,
    worried: genericOldMan5WorriedPose,
  },
  portrait: portraitAsset,
} satisfies Character;
