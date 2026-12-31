import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural child proportions, proportionate head, child, small build, round cheeks, black hair, short bob, uneven bangs, small cloth hair ribbon, plain light gray blouse, medium gray pinafore dress, cotton fabric, tied waist sash, loose sleeves, calf-length skirt, small cloth shoes, feet close together, holding skirt edge, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericYoungGirl.png';
import genericYoungGirlAfraidPose from '../../../assets/npc/genericYoungGirl-afraid.png';
import genericYoungGirlShoutingPose from '../../../assets/npc/genericYoungGirl-shouting.png';
import genericYoungGirlSmilingPose from '../../../assets/npc/genericYoungGirl-smiling.png';
import genericYoungGirlWorriedPose from '../../../assets/npc/genericYoungGirl-worried.png';
import portraitAsset from '../../../assets/npc/genericYoungGirlPortrait.png';

export const genericYoungGirl = {
  name: 'genericYoungGirl',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    afraid: genericYoungGirlAfraidPose,
    shouting: genericYoungGirlShoutingPose,
    smiling: genericYoungGirlSmilingPose,
    worried: genericYoungGirlWorriedPose,
  },
  portrait: portraitAsset,
} satisfies Character;
