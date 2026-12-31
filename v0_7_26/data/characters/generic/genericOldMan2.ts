import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, short adult, heavyset build, round face, full cheeks, bulbous nose, short curly gray hair, thick gray handlebar mustache, shaved chin, rounded medium gray official hat, light gray robe, short medium gray shoulder cape, wide sleeves, belt medallion, embroidered cuffs, cloth boots, one palm extended upward, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericOldMan2.png';
import genericOldMan2BowingPose from '../../../assets/npc/genericOldMan2-bowing.png';
import genericOldMan2ExaminingPose from '../../../assets/npc/genericOldMan2-examining.png';
import genericOldMan2OfferingPose from '../../../assets/npc/genericOldMan2-offering.png';
import genericOldMan2PointingPose from '../../../assets/npc/genericOldMan2-pointing.png';
import genericOldMan2ShoutingPose from '../../../assets/npc/genericOldMan2-shouting.png';
import genericOldMan2SternPose from '../../../assets/npc/genericOldMan2-stern.png';
import genericOldMan2ThoughtfulPose from '../../../assets/npc/genericOldMan2-thoughtful.png';
import portraitAsset from '../../../assets/npc/genericOldMan2Portrait.png';

export const genericOldMan2 = {
  name: 'genericOldMan2',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericOldMan2BowingPose,
    examining: genericOldMan2ExaminingPose,
    offering: genericOldMan2OfferingPose,
    pointing: genericOldMan2PointingPose,
    shouting: genericOldMan2ShoutingPose,
    stern: genericOldMan2SternPose,
    thoughtful: genericOldMan2ThoughtfulPose,
  },
  portrait: portraitAsset,
} satisfies Character;
