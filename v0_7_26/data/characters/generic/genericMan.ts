import { Character } from '../../../types/character';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, average height, lean build, narrow jaw, short black hair, messy hair, plain cotton clothes, medium gray knee-length robe, off-white inner collar, cross-collar, narrow cloth sash, loose sleeves, straight gray trousers, cloth shoes, contrapposto, holding closed folding fan at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background
import image from '../../../assets/npc/genericMan.png';
import genericManAngryPose from '../../../assets/npc/genericMan-angry.png';
import genericManBowingPose from '../../../assets/npc/genericMan-bowing.png';
import genericManLaughingPose from '../../../assets/npc/genericMan-laughing.png';
import genericManOfferingPose from '../../../assets/npc/genericMan-offering.png';
import genericManPointingPose from '../../../assets/npc/genericMan-pointing.png';
import genericManShoutingPose from '../../../assets/npc/genericMan-shouting.png';
import genericManShruggingPose from '../../../assets/npc/genericMan-shrugging.png';
import genericManSmilingPose from '../../../assets/npc/genericMan-smiling.png';
import genericManSmugPose from '../../../assets/npc/genericMan-smug.png';
import genericManStartledPose from '../../../assets/npc/genericMan-startled.png';
import genericManSternPose from '../../../assets/npc/genericMan-stern.png';
import offensiveImage from '../../../assets/npc/genericMan-offensive.png';
import hitImage from '../../../assets/npc/genericMan-hit.png';
import portraitAsset from '../../../assets/npc/genericManPortrait.png';

export const genericMan = {
  name: 'genericMan',
  gender: 'male',
  allegiance: undefined,
  condition: '0',
  definitions: [],
  image,
  poses: {
    angry: genericManAngryPose,
    bowing: genericManBowingPose,
    laughing: genericManLaughingPose,
    offering: genericManOfferingPose,
    pointing: genericManPointingPose,
    shouting: genericManShoutingPose,
    shrugging: genericManShruggingPose,
    smiling: genericManSmilingPose,
    smug: genericManSmugPose,
    startled: genericManStartledPose,
    stern: genericManSternPose,
  },
  portrait: portraitAsset,
  offensiveImage: { image: offensiveImage, scale: 1 },
  hitImage: { image: hitImage, scale: 1 },
} satisfies Character;
