import { woundFissureHorror } from './woundFissureHorror';
import { woundDrownedGoldwalker } from './woundDrownedGoldwalker';
import { woundCoalescedShadow } from './woundCoalescedShadow';
import { woundGoldenColossus } from './woundGoldenColossus';
import { lowerJadeGuardian } from './lowerJadeGuardian';
import { risingJadeCurrent } from './risingJadeCurrent';
import { upperJadeGuardian } from './upperJadeGuardian';
import { EnemyEntity } from '../../../types/entity';
import { sutureback } from './sutureback';
import {
  blackDenHunter,
  blackDenFissure,
  blackDenFeeder,
  blackDenRestorer,
  blackDenRoot,
} from './blackDenPredator';
import { shadehookSwarm } from './shadehookSwarm';
import { umbralRam } from './umbralRam';
import { deepeningShade } from './deepeningShade';
import { veilRipper } from './veilRipper';
import { shaftDevourer } from './shaftDevourer';
import { marrowglassScorpion } from './marrowglassScorpion';
import { blindMarrowLeech } from './blindMarrowLeech';
import { Realm } from '../../../types/realm';
import { abyssalForgewalker } from './abyssalForgewalker';
import { abyssalFury } from './abyssalFury';
import { bloodShadowInfestedII } from './bloodShadowInfested';
import { blossomShadowInfestedII } from './blossomShadowInfested';
import { celestialShadowInfestedII } from './celestialShadowInfested';
import { cloudShadowInfestedII } from './cloudShadowInfested';
import { creatorEchoV } from './creatorEcho';
import { fistShadowInfestedII } from './fistShadowInfested';
import { gildedGoldwalker } from './gildedGoldwalker';
import { goldmarrowSovereign } from './goldmarrowSovereign';
import { pillarGolem } from './pillarGolem';
import { shadowAbyssal } from './shadowAbyssal';
import { shadowDisciple } from './shadowDisciple';
import { shadowSpewer } from './shadowSpewer';
import { weaponShadowInfestedII } from './weaponShadowInfested';
import { yingniaoII, yingniaoIII, yingniaoIV, yingniaoV, yingniaoVI } from './yingniao';
import { yinyingFury } from './yinyingFury';
import { yinyingGoldwalker } from './yinyingGoldwalker';
import { goldwalkerCastellan } from './goldwalkerCastellan';
import { goldwalkerPlatekeeper } from './goldwalkerPlatekeeper';
import { goldwalkerFurnaceGuardian } from './goldwalkerFurnaceGuardian';
import { goldwalkerGateGuardian } from './goldwalkerGateGuardian';
import { yinyingPillarWall } from './yinyingPillarWall';
import {
  yinyingShadowII,
  yinyingShadowIII,
  yinyingShadowIV,
  yinyingShadowV,
  yinyingShadowVI,
} from './yinyingShadow';
import { yinyingshiII, yinyingshiIII, yinyingshiIV, yinyingshiV, yinyingshiVI } from './yinyingshi';

export const mineMonsters = [
  woundFissureHorror,
  woundDrownedGoldwalker,
  woundCoalescedShadow,
  woundGoldenColossus,

  blackDenHunter,
  blackDenFissure,
  blackDenFeeder,
  blackDenRestorer,
  blackDenRoot,
  shadehookSwarm,
  umbralRam,
  deepeningShade,
  veilRipper,
  shaftDevourer,
  sutureback,
  marrowglassScorpion,
  blindMarrowLeech,
  bloodShadowInfestedII,
  blossomShadowInfestedII,
  celestialShadowInfestedII,
  cloudShadowInfestedII,
  fistShadowInfestedII,
  weaponShadowInfestedII,
  shadowDisciple,
  yinyingGoldwalker,
  goldwalkerPlatekeeper,
  goldwalkerFurnaceGuardian,
  goldwalkerGateGuardian,
  goldwalkerCastellan,
  yinyingFury,
  yinyingShadowII,
  yinyingShadowIII,
  yinyingShadowIV,
  yinyingShadowV,
  yinyingShadowVI,
  yinyingshiII,
  yinyingshiIII,
  yinyingshiIV,
  yinyingshiV,
  yinyingshiVI,
  yingniaoII,
  yingniaoIII,
  yingniaoIV,
  yingniaoV,
  yingniaoVI,
  abyssalFury,
  shadowSpewer,
  abyssalForgewalker,
  pillarGolem,
  shadowAbyssal,
  lowerJadeGuardian,
  risingJadeCurrent,
  upperJadeGuardian,
  yinyingPillarWall,
  creatorEchoV,
  gildedGoldwalker,
  goldmarrowSovereign,
];

export const minePathingMonsters: Record<Realm, EnemyEntity[]> = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [yinyingShadowII, yinyingShadowII, yinyingshiII, yingniaoII],
  qiCondensation: [yinyingShadowIII, yinyingShadowIII, yinyingshiIII, yingniaoIII],
  coreFormation: [yinyingShadowIV, yinyingShadowIV, yinyingshiIV, yingniaoIV],
  pillarCreation: [yinyingShadowV, yinyingShadowV, yinyingshiV, yingniaoV],
  lifeFlourishing: [yinyingShadowVI, yinyingShadowVI, yinyingshiVI, yingniaoVI],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};
