import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, short adult, average build, round face, black hair, blunt bangs, twin hair buns, light gray hair ribbons, plain medium gray cross-collar blouse, light gray pleated skirt, cotton fabric, short work apron, cloth waist sash, fitted sleeves, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericAlchemistGirl.png';
import genericAlchemistGirlAngryPose from '../../../assets/npc/genericAlchemistGirl-angry.png';
import genericAlchemistGirlSmilingPose from '../../../assets/npc/genericAlchemistGirl-smiling.png';
import genericAlchemistGirlWearyPose from '../../../assets/npc/genericAlchemistGirl-weary.png';
import portraitAsset from '../../../assets/npc/genericAlchemistGirlPortrait.png';

export const genericAlchemistGirl = {
  name: 'genericAlchemistGirl',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericAlchemistGirlAngryPose,
    smiling: genericAlchemistGirlSmilingPose,
    weary: genericAlchemistGirlWearyPose,
  },
  portrait: portraitAsset,
} satisfies Character;
