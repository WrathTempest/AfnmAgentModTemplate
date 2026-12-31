import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, short adult, very muscular male, thick neck, broad square jaw, bald, thick dark gray beard, bare arms, battered shoulder guard, plain leather bracers, sleeveless medium gray tunic, wide leather belt, ragged knee-length overskirt, loose gray pants, wrapped boots, low wide stance, clenched fists, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background
import image from '../../../assets/npc/genericThug.png';
import genericThugAngryPose from '../../../assets/npc/genericThug-angry.png';
import genericThugExaminingPose from '../../../assets/npc/genericThug-examining.png';
import genericThugPointingPose from '../../../assets/npc/genericThug-pointing.png';
import genericThugShoutingPose from '../../../assets/npc/genericThug-shouting.png';
import genericThugSternPose from '../../../assets/npc/genericThug-stern.png';
import offensiveImage from '../../../assets/npc/genericThug-offensive.png';
import hitImage from '../../../assets/npc/genericThug-hit.png';
import portraitAsset from '../../../assets/npc/genericThugPortrait.png';

export const genericThug = {
  name: 'genericThug',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericThugAngryPose,
    examining: genericThugExaminingPose,
    pointing: genericThugPointingPose,
    shouting: genericThugShoutingPose,
    stern: genericThugSternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
