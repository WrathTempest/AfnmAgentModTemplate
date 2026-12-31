import { Character } from '../../../types/character';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, average height, slim build, round face, black hair, chin-length bob, blunt bangs, plain cotton dress, medium gray ankle-length skirt, off-white cross-collar, narrow cloth sash, loose sleeves, light gray underskirt, cloth shoes, feet together, hands loosely clasped at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericWoman.png';
import genericWomanOfferingPose from '../../../assets/npc/genericWoman-offering.png';
import genericWomanPointingPose from '../../../assets/npc/genericWoman-pointing.png';
import genericWomanSadPose from '../../../assets/npc/genericWoman-sad.png';
import genericWomanShoutingPose from '../../../assets/npc/genericWoman-shouting.png';
import offensiveImage from '../../../assets/npc/genericWoman-offensive.png';
import hitImage from '../../../assets/npc/genericWoman-hit.png';
import portraitAsset from '../../../assets/npc/genericWomanPortrait.png';

export const genericWoman = {
  name: 'genericWoman',
  gender: 'female',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    offering: genericWomanOfferingPose,
    pointing: genericWomanPointingPose,
    sad: genericWomanSadPose,
    shouting: genericWomanShoutingPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1.0808 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
