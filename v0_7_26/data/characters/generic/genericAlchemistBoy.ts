import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, tall, lanky build, narrow face, black hair, messy short ponytail, plain high collar, medium gray knee-length working robe, light gray inner tunic, cotton fabric, cloth frog closures, tied waist sash, rolled sleeves, light gray waist apron, cloth shoes, one hand holding opposite wrist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericAlchemistBoy.png';
import genericAlchemistBoyBowingPose from '../../../assets/npc/genericAlchemistBoy-bowing.png';
import genericAlchemistBoyPointingPose from '../../../assets/npc/genericAlchemistBoy-pointing.png';
import genericAlchemistBoySmilingPose from '../../../assets/npc/genericAlchemistBoy-smiling.png';
import genericAlchemistBoySternPose from '../../../assets/npc/genericAlchemistBoy-stern.png';
import genericAlchemistBoyWorriedPose from '../../../assets/npc/genericAlchemistBoy-worried.png';
import portraitAsset from '../../../assets/npc/genericAlchemistBoyPortrait.png';

export const genericAlchemistBoy = {
  name: 'genericAlchemistBoy',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    bowing: genericAlchemistBoyBowingPose,
    pointing: genericAlchemistBoyPointingPose,
    smiling: genericAlchemistBoySmilingPose,
    stern: genericAlchemistBoySternPose,
    worried: genericAlchemistBoyWorriedPose,
  },
  portrait: portraitAsset,
} satisfies Character;
