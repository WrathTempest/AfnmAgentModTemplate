import { meridianSealingPalm } from '../../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { goldenGuardian } from '../../battleArts/fist/finisher/goldenGuardian';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1woman, 1girl, female character, solo, only one person, adult xianxia city constable and law-enforcer, full body, natural adult proportions, fair skin, narrow amber-gold eyes, sharply lowered brows, dark red eyeliner, tight downturned mouth, stern unsmiling expression, steady disapproving stare, extremely long straight blue-black hair flowing down her back, blunt straight bangs, thick blue braided headband, large high rounded bun capped with an antique-gold ornament, round gold forehead badge, long gold tassel earrings, standing and facing slightly right, rigid upright idle pose, shoulders square, chin level, right hand held flat across her waist sash with straight relaxed fingers, left arm lowered inside the hanging sleeve, formal white and steel-blue cross-collar constable robes, structured violet shoulder guards edged in gold, enormous white hanging sleeves with blue inner layers, broad dark-blue waist sash with a large pale-blue knot clasp, layered ankle-length steel-blue and white skirt, long navy front panel patterned with blue waves and bordered in gold, blue-and-white cloth shoes, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../../assets/npc/beishiJi.png';
import beishiJiAfraidPose from '../../../assets/npc/beishiJi-afraid.png';
import beishiJiAngryPose from '../../../assets/npc/beishiJi-angry.png';
import beishiJiBlushingPose from '../../../assets/npc/beishiJi-blushing.png';
import beishiJiLaughingPose from '../../../assets/npc/beishiJi-laughing.png';
import beishiJiOfferingPose from '../../../assets/npc/beishiJi-offering.png';
import beishiJiSeriousPose from '../../../assets/npc/beishiJi-serious.png';
import beishiJiStartledPose from '../../../assets/npc/beishiJi-startled.png';
import beishiJiSternPose from '../../../assets/npc/beishiJi-stern.png';
import beishiJiThoughtfulPose from '../../../assets/npc/beishiJi-thoughtful.png';
import beishiJiWearyPose from '../../../assets/npc/beishiJi-weary.png';
import beishiJiWorriedPose from '../../../assets/npc/beishiJi-worried.png';
import happyImage from '../../../assets/npc/beishiJi-happy.png';
import happyPortrait from '../../../assets/npc/beishiJi-happyPortrait.png';

import hitImage from '../../../assets/npc/beishiJi-hit.png';
import supportImage from '../../../assets/npc/beishiJi-support.png';
import offensiveImage from '../../../assets/npc/beishiJi-offensive.png';

import { beishiJiCompanionFlag } from './beishiJiFlags';
import { scammedWomanAssist } from '../../encounters/encounterFlags';
import { beishiJi4EarlyDef } from './definitions/beishiJi4EarlyDef';
import { beishiJi4MidDef } from './definitions/beishiJi4MidDef';
import { beishiJi4LateDef } from './definitions/beishiJi4LateDef';
import { friends } from './relationship/friends';
import { closeFriends } from './relationship/closeFriends';
import { swornSibling } from './relationship/swornSibling';
import { beishiJi5EarlyDef } from './definitions/beishiJi5EarlyDef';
import { beishiJi5MidDef } from './definitions/beishiJi5MidDef';
import { beishiJi5LateDef } from './definitions/beishiJi5LateDef';
import portraitAsset from '../../../assets/npc/beishiJiPortrait.png';

const beishiJiPoses = {
  afraid: beishiJiAfraidPose,
  angry: beishiJiAngryPose,
  blushing: beishiJiBlushingPose,
  laughing: beishiJiLaughingPose,
  offering: beishiJiOfferingPose,
  serious: beishiJiSeriousPose,
  smiling: happyImage,
  startled: beishiJiStartledPose,
  stern: beishiJiSternPose,
  thoughtful: beishiJiThoughtfulPose,
  weary: beishiJiWearyPose,
  worried: beishiJiWorriedPose,
};

export const beishiJi: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: fieldDressing,
    finisher: goldenGuardian,
    lifesaving: lastBreath,
  },
  gender: 'female',
  name: `Beishi Ji`,
  allegiance: undefined,
  bio: 'A once lost and beaten down woman, with the assistance of one person a fire was lit within her. By using that event as a stepping stone she leapt forth and improved herself, punishing corrupt nobles, keeping the peace, and working for the city of Shen Henda. With her new position and a perfect role model giving her a goal, she continues to shape the people and places she visits into one she can be proud of.',
  manualDescription:
    "Most cultivators inherit a style or learn one from a sect. Beishi Ji had to piece hers together from nothing. Fist work forms the backbone, and blossom techniques give it teeth. She filled in the gaps with celestial arts wherever she could find them. The result is a fighting style that's stubborn in the same way she is: it doesn't look pretty, but it refuses to break.",
  condition: `${beishiJiCompanionFlag} == 1`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Early',
      stats: [],
      locations: [],
      encounters: [],
    },
    {
      kind: 'neutral',
      condition: `${scammedWomanAssist} > 0`,
      realm: 'coreFormation',
      realmProgress: 'Early',
      stats: [],
      locations: [],
      encounters: [],
    },
    beishiJi4EarlyDef,
    beishiJi4MidDef,
    beishiJi4LateDef,
    beishiJi5EarlyDef,
    beishiJi5MidDef,
    beishiJi5LateDef,
  ],
  portrait: portraitAsset,
  image: image,
  poses: beishiJiPoses,
  combatIdleImage: image,
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1.0775 },
  imageOverride: [
    {
      image: happyImage,
      poses: beishiJiPoses,
      portrait: happyPortrait,
      condition: `${beishiJiCompanionFlag} == 1`,
    },
  ],
  relationship: [friends, closeFriends, swornSibling],
};
