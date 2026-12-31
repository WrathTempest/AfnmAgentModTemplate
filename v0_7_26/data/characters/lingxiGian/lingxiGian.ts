import { frostShard } from '../../battleArts/cloud/hoarfrost/frostShard';
import { snapFreeze } from '../../battleArts/cloud/hoarfrost/specials/snapFreeze';
import { disruptingThrow } from '../../battleArts/none/utility/disruptingThrow';
import { whiteout } from '../../battleArts/cloud/finisher/whiteout';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../../types/character';

// Art prompt: 1girl, solo, female focus, adult woman, full body, standing, natural adult proportions, tall, curvy, large breasts, narrow waist, fair skin, black hair, very long hair, voluminous hair, hair bun, half updo, thick braids, braided sidelocks, hair flowing behind body, long side bangs, hair over one eye, red eyes, sharp eyes, long eyelashes, furrowed eyebrows, closed mouth, stern expression, gold hair ornament, red gemstone, large hoop earrings, black dress, form-fitting dress, high collar, chest cutout, cleavage, bare shoulders, detached purple sleeves, elbow-length sleeves, gold trim, purple gemstone brooch, wide black waist sash, ornate belt buckle, braided belt, hanging gold ornaments, metal wrist cuffs, black flower ring, long skirt, floor-length dress, pale blue skirt lining, silver cloud embroidery, trailing hem, black sandals, hand on hip, contrapposto, chin raised, looking at viewer, chinese clothes, xianxia, detailed fabric folds, detailed hair, simple background, white background
import image from '../../../assets/npc/lingxiGian.png';
import lingxiGianAngryPose from '../../../assets/npc/lingxiGian-angry.png';
import lingxiGianBlushingPose from '../../../assets/npc/lingxiGian-blushing.png';
import lingxiGianExaminingPose from '../../../assets/npc/lingxiGian-examining.png';
import lingxiGianFlushedPose from '../../../assets/npc/lingxiGian-flushed.png';
import lingxiGianOfferingPose from '../../../assets/npc/lingxiGian-offering.png';
import lingxiGianPointingPose from '../../../assets/npc/lingxiGian-pointing.png';
import lingxiGianSadPose from '../../../assets/npc/lingxiGian-sad.png';
import lingxiGianSensuousPose from '../../../assets/npc/lingxiGian-sensuous.png';
import lingxiGianSmilingPose from '../../../assets/npc/lingxiGian-smiling.png';
import lingxiGianSmugPose from '../../../assets/npc/lingxiGian-smug.png';
import lingxiGianStartledPose from '../../../assets/npc/lingxiGian-startled.png';
import lingxiGianSternPose from '../../../assets/npc/lingxiGian-stern.png';
import lingxiGianThoughtfulPose from '../../../assets/npc/lingxiGian-thoughtful.png';
import lingxiGianWearyPose from '../../../assets/npc/lingxiGian-weary.png';
import lingxiGianWorriedPose from '../../../assets/npc/lingxiGian-worried.png';
import portrait from '../../../assets/npc/lingxiGianPortrait.png';
import dualCultivationIdleImage from '../../../assets/npc/lingxiGian-dual-cultivation.png';
import dualCultivationSatisfactionImage from '../../../assets/npc/lingxiGian-dual-cultivation-satisfaction.png';
import dualCultivationPainImage from '../../../assets/npc/lingxiGian-dual-cultivation-pain.png';

import hitImage from '../../../assets/npc/lingxiGian-hit.png';
import supportImage from '../../../assets/npc/lingxiGian-support.png';
import defensiveImage from '../../../assets/npc/lingxiGian-defensive.png';

import { lingxiGianUnlocked, lingxiGianName } from './lingxiGianFlags';
import { lingxiGian3LateDef } from './definitions/lingxiGian3LateDef';
import { lingxiGianDistant } from './relationship/lingxiGianDistant';
import { lingxiGianFriendly } from './relationship/lingxiGianFriendly';
import { lingxiGianCloseFriends } from './relationship/lingxiGianCloseFriends';
import { lingxiGian4LateDef } from './definitions/lingxiGian4LateDef';
import { lingxiGianSwornSibling } from './relationship/lingxiGianSwornSibling';
import { lingxiGianPartner } from './relationship/lingxiGianPartners';
import { lingxiGianDaoPartner } from './relationship/lingxiGianDaoPartner';
import { lingxiGian5LateDef } from './definitions/lingxiGian5LateDef';
import { lingxiGianTrueSibling } from './relationship/lingxiGianTrueSibling';
import { lingxiGianBloodSibling } from './relationship/lingxiGianBloodSibling';
import { lingxiGianSoulSibling } from './relationship/lingxiGianSoulSibling';
import { lingxiGianHeartBound } from './relationship/lingxiGianHeartBound';
import { lingxiGianEstranged } from './relationship/lingxiGianEstranged';
import { lingxiGianForgiven } from './relationship/lingxiGianForgiven';
import { lingxiGianReconciled } from './relationship/lingxiGianReconciled';
import { lingxiGianBoundAgain } from './relationship/lingxiGianBoundAgain';

export const lingxiGian: Character = {
  battleLoadout: {
    martial: frostShard,
    special: snapFreeze,
    utility: disruptingThrow,
    finisher: whiteout,
    lifesaving: desperateEvasion,
  },
  name: lingxiGianName,
  gender: 'female',
  allegiance: 'Noble Gian',
  bio: 'The beautiful older sister of Shiao Gian, and one of the hopes of the future of House Gian. Her demeanour is cold and aloof, and she has a vicious tongue when people deign to disturb her. Her interests lie in the art of refining pills, and on excelling in any form of competition she can find. She is often found as the champion in tournaments around Shen Henda city, and has earned the monicker of "The Blizzard Princess".',
  manualDescription:
    "The Shen Henda tournament circuits know Lingxi Gian as the Blizzard Princess, and she's earned the name. Her cloud techniques pile on layer after layer of pressure until opponents can barely stand, let alone fight back. She wins by suffocation more than force. By the time you realise how bad it's gotten, you're already buried.",
  definitions: [lingxiGian3LateDef, lingxiGian4LateDef, lingxiGian5LateDef],
  relationship: [
    lingxiGianDistant,
    lingxiGianFriendly,
    lingxiGianCloseFriends,
    lingxiGianSwornSibling,
  ],
  relationshipPaths: {
    lovers: [lingxiGianPartner, lingxiGianDaoPartner, lingxiGianHeartBound],
    sworn: [lingxiGianTrueSibling, lingxiGianBloodSibling, lingxiGianSoulSibling],
    breakup: [lingxiGianEstranged, lingxiGianForgiven, lingxiGianReconciled, lingxiGianBoundAgain],
  },
  condition: lingxiGianUnlocked,
  image: image,
  poses: {
    angry: lingxiGianAngryPose,
    blushing: lingxiGianBlushingPose,
    examining: lingxiGianExaminingPose,
    flushed: lingxiGianFlushedPose,
    offering: lingxiGianOfferingPose,
    pointing: lingxiGianPointingPose,
    sad: lingxiGianSadPose,
    sensuous: lingxiGianSensuousPose,
    smiling: lingxiGianSmilingPose,
    smug: lingxiGianSmugPose,
    startled: lingxiGianStartledPose,
    stern: lingxiGianSternPose,
    thoughtful: lingxiGianThoughtfulPose,
    weary: lingxiGianWearyPose,
    worried: lingxiGianWorriedPose,
  },
  dualCultivationImageOverrides: [
    {
      condition: 'devMode || patreon',
      image: dualCultivationIdleImage,
      receivingImages: {
        satisfaction: dualCultivationSatisfactionImage,
        pain: dualCultivationPainImage,
      },
    },
  ],
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  defensiveImage: { image: defensiveImage, scale: 1 },
};
