import { nourishingPetals } from '../../battleArts/blossom/bloomSap/nourishingPetals';
import { fullBloom } from '../../battleArts/blossom/bloomSap/specials/fullBloom';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { returningSpring } from '../../battleArts/blossom/finisher/returningSpring';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../../types/character';

// Art prompt: 1woman, solo female character, only one person, adult xianxia living cloth creation, natural adult proportions, tall statuesque build, lavender fabric skin, long violet hair beneath a horned stitched headdress, luminous eyes, serene curious expression, poised idle stance with both palms open, layered plum and lilac ceremonial robes shaped from living silk, gold thread seams, red-violet gemstone clasp, trailing ribbon sleeves, embroidered cloth shoes
import image from '../../../assets/npc/feiNaLi.png';
import feiNaLiExaminingPose from '../../../assets/npc/feiNaLi-examining.png';
import feiNaLiOfferingPose from '../../../assets/npc/feiNaLi-offering.png';
import feiNaLiSmilingPose from '../../../assets/npc/feiNaLi-smiling.png';
import feiNaLiThoughtfulPose from '../../../assets/npc/feiNaLi-thoughtful.png';
import feiNaLiWearyPose from '../../../assets/npc/feiNaLi-weary.png';
import feiNaLiWorriedPose from '../../../assets/npc/feiNaLi-worried.png';
import portrait from '../../../assets/npc/feiNaLiPortrait.png';

import { feiNaLiName, feiNaLiUnlocked } from './feiNaLiFlags';
import { feiNaLiDefinitions } from './feiNaLiDefinitions';
import { acquaintance } from './relationship/acquaintance';
import { friends } from './relationship/friends';
import { closeFriends } from './relationship/closeFriends';

export const feiNaLi: Character = {
  battleLoadout: {
    martial: nourishingPetals,
    special: fullBloom,
    utility: fieldDressing,
    finisher: returningSpring,
    lifesaving: desperateEvasion,
  },
  name: feiNaLiName,
  gender: 'female',
  allegiance: undefined,
  bio: 'The Needle Fairy spent her life trying to turn cloth into something that could truly live, and failed every time but one. Fei Na Li was that one, her last work, a figure sewn from fabric with a life set to wake inside it. Her maker broke at the wall before it stirred, and the masterpiece sat dormant in the sealed workshop until a living presence finally woke it. Now Fei Na Li walks the roads and markets, flesh and blood and sane, a skilled clothmaker still learning how everything else about the world works.',
  condition: feiNaLiUnlocked,
  definitions: feiNaLiDefinitions,
  relationship: [acquaintance, friends, closeFriends],
  image: image,
  poses: {
    examining: feiNaLiExaminingPose,
    offering: feiNaLiOfferingPose,
    smiling: feiNaLiSmilingPose,
    thoughtful: feiNaLiThoughtfulPose,
    weary: feiNaLiWearyPose,
    worried: feiNaLiWorriedPose,
  },
  portrait: portrait,
};
