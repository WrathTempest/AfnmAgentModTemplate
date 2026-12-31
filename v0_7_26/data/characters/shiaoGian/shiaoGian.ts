import { gatheringSquall } from '../../battleArts/cloud/stormCanopy/gatheringSquall';
import { lightningOrb } from '../../battleArts/cloud/stormCanopy/specials/lightningOrb';
import { retreatingStep } from '../../battleArts/none/utility/retreatingStep';
import { thunderhead } from '../../battleArts/cloud/finisher/thunderhead';
import { desperateEvasion } from '../../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../../types/character';

// Art prompt: 1man, male character, solo, only one person, 18 years old, xianxia noble disciple and sect bully, full body, young man, broad-shouldered build, fair skin, narrow reddish-brown eyes, enormous sharply angled black eyebrows, faint goatee, smug contemptuous tooth-showing smirk, arrogant smirk, punchable face, smug face, frowning, glaring, smirking, chin lowered as he looks down at the viewer, standing and facing forward, domineering pose, ornate navy and slate-blue cross-collar robe, enormous pale-grey hanging sleeves, raised bronze shoulder panels with cyan trim, blue inner collar, engraved cyan-and-gold bracers, broad red leather belt with gold medallions and purple tassels, long navy front panel patterned with gold waves, cropped charcoal trousers, red-and-gold sandals, no weapon, no aura, no halo, no floating ornaments, no spell effects
import image from '../../../assets/npc/shiaoGian.png';
import shiaoGianAfraidPose from '../../../assets/npc/shiaoGian-afraid.png';
import shiaoGianAngryPose from '../../../assets/npc/shiaoGian-angry.png';
import shiaoGianLaughingPose from '../../../assets/npc/shiaoGian-laughing.png';
import shiaoGianPointingPose from '../../../assets/npc/shiaoGian-pointing.png';
import shiaoGianShoutingPose from '../../../assets/npc/shiaoGian-shouting.png';
import shiaoGianSmugPose from '../../../assets/npc/shiaoGian-smug.png';
import shiaoGianStartledPose from '../../../assets/npc/shiaoGian-startled.png';
import shiaoGianSternPose from '../../../assets/npc/shiaoGian-stern.png';
import shiaoGianWorriedPose from '../../../assets/npc/shiaoGian-worried.png';

import hitImage from '../../../assets/npc/shiaoGian-hit.png';
import supportImage from '../../../assets/npc/shiaoGian-support.png';
import offensiveImage from '../../../assets/npc/shiaoGian-offensive.png';

import { shiaoGianName, shiaoGianUnlocked } from './shiaoGianFlags';
import { shiaoGian1LateNewGame } from './definitions/shiaoGian1LateNewGame';
import { shiaoGian1Late } from './definitions/shiaoGian1Late';
import { shiaoGian2Early } from './definitions/shiaoGian2Early';
import { shiaoGian2Mid } from './definitions/shiaoGian2Mid';
import { shiaoGian2Late } from './definitions/shiaoGian2Late';
import { shiaoGian2LateFlee } from './definitions/shiaoGian2LateFlee';
import { shiaoGian2LateShenHenda } from './definitions/shiaoGian2LateShenHenda';
import portraitAsset from '../../../assets/npc/shiaoGianPortrait.png';

export const shiaoGian: Character = {
  battleLoadout: {
    martial: gatheringSquall,
    special: lightningOrb,
    utility: retreatingStep,
    finisher: thunderhead,
    lifesaving: desperateEvasion,
  },
  gender: 'male',
  name: shiaoGianName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'outerDisciple',
    rankProgression: 'simulated',
  },
  bio: 'An outer disciple of the Nine Mountain Sect and a member of the noble House Gian. A bitter bully, he despises anyone who is not of noble blood, and is willing to attack and harass any he sees as weak enough to win against. As a result, he has set his sights on the player, and will take any opportunity to attempt to force them to leave the sect.',
  definitions: [
    shiaoGian1LateNewGame,
    shiaoGian1Late,
    shiaoGian2Early,
    shiaoGian2Mid,
    shiaoGian2Late,
    shiaoGian2LateFlee,
    shiaoGian2LateShenHenda,
  ],
  condition: shiaoGianUnlocked,
  image: image,
  poses: {
    afraid: shiaoGianAfraidPose,
    angry: shiaoGianAngryPose,
    laughing: shiaoGianLaughingPose,
    pointing: shiaoGianPointingPose,
    shouting: shiaoGianShoutingPose,
    smug: shiaoGianSmugPose,
    startled: shiaoGianStartledPose,
    stern: shiaoGianSternPose,
    worried: shiaoGianWorriedPose,
  },
  portrait: portraitAsset,
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1.2397 },
};
