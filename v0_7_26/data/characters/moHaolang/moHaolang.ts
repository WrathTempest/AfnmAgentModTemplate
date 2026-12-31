import { corruptingCut } from '../../battleArts/blood/crimsonBurden/corruptingCut';
import { coagulatingMend } from '../../battleArts/blood/crimsonBurden/specials/coagulatingMend';
import { cleansingBreath } from '../../battleArts/none/utility/cleansingBreath';
import { scarletCitadel } from '../../battleArts/blood/finisher/scarletCitadel';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types';
import { unseenCalamityAtTomb } from '../../quests/moHaolang/unseenCalamityFlags';
import { tombOfLuBuLinName } from '../../locations/locationNames';
import { moHaolangChibiName, moHaolangMet, moHaolangName } from './moHaolangFlags';
// Art prompt: 1boy, solo, male focus, adult male, full body, standing, tall, natural adult proportions, athletic build, anthro, wolf boy, wolf head, white fur, long canine muzzle, black nose, tall pointed ears, tan ear tips, cream inner ears, swept-back white hair, gold hair ornament, thick swept-back cheek fur, white neck ruff, red markings above eyes, charcoal markings around eyes, golden eyes, narrow eyes, slit pupils, slight smirk, chin raised, three-quarter view, looking at viewer, tall flared navy collar, layered blue robes, cross-collar, ivory inner robe, long cobalt blue lapels, red shoulder panels, gold wave patterns, gold shoulder trim, wide flowing sleeves, white fur trim, navy sleeve lining, gold-edged wrist guards, broad navy waist sash, red braided waist cord, turquoise beads, blue jade ring pendant, hanging gemstone ornaments, knotted cords, long slate blue central robe panel, embroidered cloud patterns, broad gold embroidered hem, ivory side panels, layered flowing fabric, white-furred hands, claws, one hand resting at waist, other hand lowered, dark trousers, open-toed sandals, red ankle straps, clawed feet, (multiple large fluffy white tails:1.2), nine tails, thick bushy tails, tails fanned behind body, upward curling tail tips, chinese clothes, xianxia, ornate clothing, detailed fur, detailed embroidery, blue and vermilion and gold color scheme, simple background, white background
import humanoidImage from '../../../assets/npc/moHaolang.png';
import moHaolangAngryPose from '../../../assets/npc/moHaolang-angry.png';
import moHaolangOfferingPose from '../../../assets/npc/moHaolang-offering.png';
import moHaolangPointingPose from '../../../assets/npc/moHaolang-pointing.png';
import moHaolangShoutingPose from '../../../assets/npc/moHaolang-shouting.png';
import moHaolangSmilingPose from '../../../assets/npc/moHaolang-smiling.png';
import moHaolangStartledPose from '../../../assets/npc/moHaolang-startled.png';
import moHaolangSternPose from '../../../assets/npc/moHaolang-stern.png';
import moHaolangThoughtfulPose from '../../../assets/npc/moHaolang-thoughtful.png';
import moHaolangWearyPose from '../../../assets/npc/moHaolang-weary.png';
import humanoidPortrait from '../../../assets/npc/moHaolangPortrait.png';
/*import chibiImage from '';
import chibiPortrait from '';*/
import { moHaolang5EarlyDef } from './definitions/moHaolang5EarlyDef';
import { moHaolang5MidDef } from './definitions/moHaolang5MidDef';
import { moHaolang5LateDef } from './definitions/moHaolang5LateDef';
import { moHaolangAcquaintance } from './relationship/moHaolangAcquaintance';
import { moHaolangFriend } from './relationship/moHaolangFriend';

import hitImage from '../../../assets/npc/moHaolang-hit.png';
import offensiveImage from '../../../assets/npc/moHaolang-offensive.png';

const moHaolangPoses = {
  angry: moHaolangAngryPose,
  offering: moHaolangOfferingPose,
  pointing: moHaolangPointingPose,
  shouting: moHaolangShoutingPose,
  smiling: moHaolangSmilingPose,
  startled: moHaolangStartledPose,
  stern: moHaolangSternPose,
  thoughtful: moHaolangThoughtfulPose,
  weary: moHaolangWearyPose,
};

export const moHaolang: Character = {
  battleLoadout: {
    martial: corruptingCut,
    special: coagulatingMend,
    utility: cleansingBreath,
    finisher: scarletCitadel,
    lifesaving: lastBreath,
  },
  gender: 'male',
  name: moHaolangName,
  allegiance: undefined,
  bio: 'Humanoid wolf, comes from a different, now destroyed fragment of the collapsed world we reside.',
  manualDescription:
    "Whatever world Mo Haolang came from, it didn't fight fair. His blood techniques turn the body against itself: purify his own to strengthen, corrupt his opponent's to weaken. Every hit he takes, he gives back worse. Nobody in the Nine Mountains region has seen anything like it, which means nobody knows how to counter it either.",
  condition: moHaolangMet,
  definitions: [moHaolang5EarlyDef, moHaolang5MidDef, moHaolang5LateDef],
  locationOverrides: [{ condition: unseenCalamityAtTomb, location: tombOfLuBuLinName }],
  relationship: [moHaolangAcquaintance, moHaolangFriend],
  portrait: humanoidPortrait,
  image: humanoidImage,
  poses: moHaolangPoses,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  /*imageOverride: [
    {
      image: chibiImage,
      portrait: chibiPortrait,
      condition: `(${moHaolangTransformationSeen} == 1) && ((yearMonth < 4) || (yearMonth > 6 && yearMonth < 10))`,
    },
  ],*/
};

export const moHaolangChibi: Character = {
  gender: 'male',
  name: moHaolangChibiName,
  displayName: 'Mo Haolang',
  allegiance: undefined,
  bio: 'Chibi version for use to introduce transformation',
  condition: `1`,
  definitions: [],
  portrait: humanoidPortrait, //change this to chibi
  image: humanoidImage, //change this to chibi
  poses: moHaolangPoses,
  hitImage: { image: hitImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
};
