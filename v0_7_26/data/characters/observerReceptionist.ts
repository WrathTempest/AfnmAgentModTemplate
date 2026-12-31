import { nightweavingRay } from '../battleArts/celestial/lunarShroud/nightweavingRay';
import { moonMirror } from '../battleArts/celestial/lunarShroud/specials/moonMirror';
import { fieldDressing } from '../battleArts/none/utility/fieldDressing';
import { eclipseDominion } from '../battleArts/celestial/finisher/eclipseDominion';
import { desperateEvasion } from '../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../types';
import { starObserversName } from '../locations/locationNames';
// Art prompt: 1woman, 1girl, solo female character, only one person, young adult xianxia observatory receptionist, full body, natural adult proportions, petite build, light olive skin, dark violet hair in two neat looped buns decorated with peach blossoms and blue beads, attentive professional expression, welcoming idle pose with one palm held open at waist height, layered sky-blue, soft lilac, and ivory scholar robes, rose-gold sash fittings, long ribbon loops, cloud-patterned skirt, pale slippers
import image from '../../assets/npc/ShenRuoyun.png';
import shenRuoyunBowingPose from '../../assets/npc/ShenRuoyun-bowing.png';
import shenRuoyunExaminingPose from '../../assets/npc/ShenRuoyun-examining.png';
import shenRuoyunLaughingPose from '../../assets/npc/ShenRuoyun-laughing.png';
import shenRuoyunSmilingPose from '../../assets/npc/ShenRuoyun-smiling.png';
import shenRuoyunStartledPose from '../../assets/npc/ShenRuoyun-startled.png';
import shenRuoyunWearyPose from '../../assets/npc/ShenRuoyun-weary.png';
import shenRuoyunWorriedPose from '../../assets/npc/ShenRuoyun-worried.png';
import portraitAsset from '../../assets/npc/ShenRuoyunPortrait.png';

export const observerReceptionist: Character = {
  battleLoadout: {
    martial: nightweavingRay,
    special: moonMirror,
    utility: fieldDressing,
    finisher: eclipseDominion,
    lifesaving: desperateEvasion,
  },
  gender: 'female',
  name: 'Shen Ruoyun',
  allegiance: starObserversName,
  sectMembership: {
    rank: 'coreDisciple',
    rankProgression: 'fixed',
  },
  bio: 'The diligent and respectful receptionist for the Star Observer guild.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Early',
      shopInteraction: [],
      talkInteraction: [],
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    bowing: shenRuoyunBowingPose,
    examining: shenRuoyunExaminingPose,
    laughing: shenRuoyunLaughingPose,
    smiling: shenRuoyunSmilingPose,
    startled: shenRuoyunStartledPose,
    weary: shenRuoyunWearyPose,
    worried: shenRuoyunWorriedPose,
  },
};
