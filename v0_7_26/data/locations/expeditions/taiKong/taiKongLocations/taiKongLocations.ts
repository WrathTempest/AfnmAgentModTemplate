import { GameLocation } from '../../../../../types';
import {
  activeVolcanoZoneName,
  ancientGardenName,
  auspiciousComplexName,
  burningPlainsName,
  caveAbodeName,
  caveMuralName,
  collapsedSectLibraryName,
  craftingInstituteName,
  crumbledFurnaceDenName,
  decrepitTempleName,
  echoingCallName,
  endlessSinkholeName,
  foldingCoreQiName,
  formationWorkshopName,
  hiddenSanctuaryName,
  hiddenWaterfallName,
  inheritanceGroundsInteriorName,
  inheritanceGroundsName,
  masterAlchemistChamberName,
  oozingVitalityName,
  qiSpringName,
  qitherBeaconName,
  rampagingEliteName,
  recluseAlchemyHutName,
  reforgingArrayName,
  ripplingDistortionsName,
  scorchedEarthName,
  sealedCraftingChamberName,
  sectStorageRubbleName,
  shieldedGardenName,
  shrineRuinsName,
  solitaryTempleName,
  spatialPassageName,
  tranquilGazeboName,
  untouchedOrchardName,
  vastQitherName,
  wanderersDenName,
} from './taiKongLocationNames';

import vastQitherBG from '../../../../../assets/expedition/backgrounds/vastQitherBG.png';
import foldingCoreBG from '../../../../../assets/expedition/backgrounds/foldingCoreBG.png';
import echoingCallBG from '../../../../../assets/expedition/backgrounds/echoingCallBG.png';
import formationWorkshopBG from '../../../../../assets/expedition/backgrounds/formationWorkshopBG.png';
import oozingBG from '../../../../../assets/expedition/backgrounds/oozingVitalityBG.png';
import reforgingArrayBG from '../../../../../assets/expedition/backgrounds/reforgingArrayBG.png';
import spatialPassageBG from '../../../../../assets/expedition/backgrounds/spatialPassageBG.png';
import caveAbodeBG from '../../../../../assets/expedition/backgrounds/caveAbodeBG.png';
import hiddenSanctuaryBG from '../../../../../assets/expedition/backgrounds/hiddenSanctuaryBG.png';
import rampagingEliteBG from '../../../../../assets/expedition/backgrounds/rampagingEliteBG.png';
import ripplingBG from '../../../../../assets/expedition/backgrounds/ripplingDistortionsBG.png';
import crumbledBG from '../../../../../assets/expedition/backgrounds/crumbledFurnaceBG.png';
import sealedCraftingChamberBG from '../../../../../assets/expedition/backgrounds/sealedCraftingChamberBG.png';
import masterAlchemistBG from '../../../../../assets/expedition/backgrounds/masterAlchemistBG.png';
import ancientGardenBG from '../../../../../assets/expedition/backgrounds/ancientGardenBG.png';
import decrepitTempleBG from '../../../../../assets/expedition/backgrounds/decrepitTempleBG.png';
import isolatedTempleBG from '../../../../../assets/expedition/backgrounds/isolatedTempleBG.png';
import scorchedEarthBG from '../../../../../assets/expedition/backgrounds/scorchedEarthBG.png';
import activeVolcanoBG from '../../../../../assets/expedition/backgrounds/activeVolcanoBG.png';
import burningPlainsBG from '../../../../../assets/expedition/backgrounds/burningPlainsBG.png';
import qiSpringBG from '../../../../../assets/expedition/backgrounds/qiSpringBG.png';
import untouchedOrchardBG from '../../../../../assets/expedition/backgrounds/untouchedOrchardBG.png';
import complexBG from '../../../../../assets/expedition/backgrounds/complexBG.png';
import beaconBG from '../../../../../assets/expedition/backgrounds/qitherBeaconBG.png';
import shrineBG from '../../../../../assets/expedition/backgrounds/shrineRuinsBG.png';
import instituteBG from '../../../../../assets/expedition/backgrounds/craftingInstituteBG.png';
import libraryBG from '../../../../../assets/expedition/backgrounds/collapsedSectLibraryBG.png';
import denBG from '../../../../../assets/expedition/backgrounds/wanderersDenBG.png';
import muralBG from '../../../../../assets/expedition/backgrounds/caveMuralBG.png';
import gazeboBG from '../../../../../assets/expedition/backgrounds/gazeboBG.png';
import waterfallBG from '../../../../../assets/expedition/backgrounds/waterfallBG.png';
import waterfallInteriorBG from '../../../../../assets/expedition/backgrounds/waterfallInteriorBG.png';
import inheritanceBG from '../../../../../assets/expedition/backgrounds/inheritanceBG.png';
import inheritanceInteriorBG from '../../../../../assets/expedition/backgrounds/inheritanceInteriorBG.png';
import recluseBG from '../../../../../assets/expedition/backgrounds/recluseAlchemyBG.png';
import storageBG from '../../../../../assets/expedition/backgrounds/storageRubbleBG.png';
import sinkholeExteriorBG from '../../../../../assets/expedition/backgrounds/sinkholeExteriorBG.png';
import sinkholeInteriorBG from '../../../../../assets/expedition/backgrounds/sinkholeInteriorBG.png';
import sinkholeBG from '../../../../../assets/expedition/backgrounds/endlessSinkholeBG.png';
import shieldedGardenBG from '../../../../../assets/expedition/backgrounds/shieldedGardenBG.png';
import shieldedGardenExteriorBG from '../../../../../assets/expedition/backgrounds/shieldedGardenExterior.png';

const locationBase: GameLocation = {
  name: '',
  description: '',
  image: 'none',
  icon: 'none',
  screenEffect: 'mist',
  music: 'Expedition',
  ambience: 'Crypt',
  position: {
    x: 0,
    y: 0,
  },
  size: 'normal',
  unlocks: [],
};

export const qiSpringLocation: GameLocation = {
  ...locationBase,
  name: qiSpringName,
  battleArena: 'springStone',
  image: qiSpringBG,
};

export const untouchedOrchardLocation: GameLocation = {
  ...locationBase,
  name: untouchedOrchardName,
  battleArena: 'herbBeds',
  image: untouchedOrchardBG,
};

export const auspiciousComplexLocation: GameLocation = {
  ...locationBase,
  name: auspiciousComplexName,
  battleArena: 'goldenTerrace',
  image: complexBG,
};

export const scorchedEarthLocation: GameLocation = {
  ...locationBase,
  name: scorchedEarthName,
  battleArena: 'cinderField',
  image: scorchedEarthBG,
};

export const activeVolcanoZoneLocation: GameLocation = {
  ...locationBase,
  name: activeVolcanoZoneName,
  battleArena: 'lavaRock',
  image: activeVolcanoBG,
};

export const burningPlainsLocation: GameLocation = {
  ...locationBase,
  name: burningPlainsName,
  battleArena: 'cinderField',
  image: burningPlainsBG,
};

export const qitherBeaconLocation: GameLocation = {
  ...locationBase,
  name: qitherBeaconName,
  battleArena: 'mechanismFloor',
  image: beaconBG,
};

export const ripplingDistortionsLocation: GameLocation = {
  ...locationBase,
  name: ripplingDistortionsName,
  battleArena: 'spatialGlass',
  image: ripplingBG,
};

export const crumbledFurnaceDenLocation: GameLocation = {
  ...locationBase,
  name: crumbledFurnaceDenName,
  battleArena: 'forgeBrick',
  image: crumbledBG,
};

export const sealedCraftingChamberLocation: GameLocation = {
  ...locationBase,
  name: sealedCraftingChamberName,
  battleArena: 'alchemyTiles',
  image: sealedCraftingChamberBG,
};

export const masterAlchemistChamberLocation: GameLocation = {
  ...locationBase,
  name: masterAlchemistChamberName,
  battleArena: 'alchemyTiles',
  image: masterAlchemistBG,
};

export const ancientGardenLocation: GameLocation = {
  ...locationBase,
  name: ancientGardenName,
  battleArena: 'petalGrove',
  image: ancientGardenBG,
};

export const decrepitTempleLocation: GameLocation = {
  ...locationBase,
  name: decrepitTempleName,
  battleArena: 'templeSlate',
  image: decrepitTempleBG,
};

export const solitaryTempleLocation: GameLocation = {
  ...locationBase,
  name: solitaryTempleName,
  battleArena: 'templeSlate',
  image: isolatedTempleBG,
};

export const spatialPassageLocation: GameLocation = {
  ...locationBase,
  name: spatialPassageName,
  battleArena: 'spatialGlass',
  image: spatialPassageBG,
};

export const caveAbodeLocation: GameLocation = {
  ...locationBase,
  name: caveAbodeName,
  battleArena: 'caveDust',
  image: caveAbodeBG,
};

export const hiddenSanctuaryLocation: GameLocation = {
  ...locationBase,
  name: hiddenSanctuaryName,
  battleArena: 'petalGrove',
  image: hiddenSanctuaryBG,
};

export const rampagingEliteLocation: GameLocation = {
  ...locationBase,
  name: rampagingEliteName,
  battleArena: 'nestLedge',
  image: rampagingEliteBG,
};

export const vastQitherLocation: GameLocation = {
  ...locationBase,
  name: vastQitherName,
  battleArena: 'qitherBed',
  image: vastQitherBG,
};

export const foldingCoreQiLocation: GameLocation = {
  ...locationBase,
  name: foldingCoreQiName,
  battleArena: 'qitherBed',
  image: foldingCoreBG,
};

export const echoingCallLocation: GameLocation = {
  ...locationBase,
  name: echoingCallName,
  battleArena: 'cavern',
  image: echoingCallBG,
};

export const formationWorkshopLocation: GameLocation = {
  ...locationBase,
  name: formationWorkshopName,
  battleArena: 'bronzeWorkshop',
  image: formationWorkshopBG,
};

export const oozingVitalityLocation: GameLocation = {
  ...locationBase,
  name: oozingVitalityName,
  battleArena: 'shadowClay',
  image: oozingBG,
};

export const refogringArrayLocation: GameLocation = {
  ...locationBase,
  name: reforgingArrayName,
  battleArena: 'bronzeWorkshop',
  image: reforgingArrayBG,
};

export const shrineRuinsLocation: GameLocation = {
  ...locationBase,
  name: shrineRuinsName,
  battleArena: 'templeSlate',
  image: shrineBG,
};

//puzzle locations
export const craftingInstituteLocation: GameLocation = {
  ...locationBase,
  name: craftingInstituteName,
  battleArena: 'bronzeWorkshop',
  image: instituteBG,
};

export const collapsedSectLocation: GameLocation = {
  ...locationBase,
  name: collapsedSectLibraryName,
  battleArena: 'excavationCamp',
  image: libraryBG,
};

export const wanderersDenLocation: GameLocation = {
  ...locationBase,
  name: wanderersDenName,
  battleArena: 'caveDust',
  image: denBG,
};

export const caveMuralLocation: GameLocation = {
  ...locationBase,
  name: caveMuralName,
  battleArena: 'caveDust',
  image: muralBG,
};

export const tranquilGazeboLocation: GameLocation = {
  ...locationBase,
  name: tranquilGazeboName,
  battleArena: 'silkWorkshop',
  image: gazeboBG,
};

export const hiddenWaterfallLocation: GameLocation = {
  ...locationBase,
  name: hiddenWaterfallName,
  battleArena: 'shoreline',
  image: waterfallBG,
};

export const hiddenWaterfallBaseLocation: GameLocation = {
  ...locationBase,
  name: hiddenWaterfallName + ' Base',
  battleArena: 'springStone',
  image: waterfallInteriorBG,
};

export const inheritanceGroundsLocation: GameLocation = {
  ...locationBase,
  name: inheritanceGroundsName,
  battleArena: 'trialFloor',
  image: inheritanceBG,
};

export const inheritanceGroundsInteriorLocation: GameLocation = {
  ...locationBase,
  name: inheritanceGroundsInteriorName,
  battleArena: 'trialFloor',
  image: inheritanceInteriorBG,
};

export const recluseAlchemyHutLocation: GameLocation = {
  ...locationBase,
  name: recluseAlchemyHutName,
  battleArena: 'forgeBrick',
  image: recluseBG,
};

export const sectStorageRubbleLocation: GameLocation = {
  ...locationBase,
  name: sectStorageRubbleName,
  battleArena: 'excavationCamp',
  image: storageBG,
};

export const endlessSinkholeLocation: GameLocation = {
  ...locationBase,
  name: endlessSinkholeName,
  battleArena: 'sinkholeRock',
  image: sinkholeBG,
};

export const endlessSinkholeExteriorLocation: GameLocation = {
  ...locationBase,
  name: endlessSinkholeName + ' Cave',
  battleArena: 'sinkholeRock',
  image: sinkholeExteriorBG,
};

export const endlessSinkholeInteriorLocation: GameLocation = {
  ...locationBase,
  name: endlessSinkholeName + ' Abode',
  battleArena: 'cavern',
  image: sinkholeInteriorBG,
};

export const shieldedGardenInteriorLocation: GameLocation = {
  ...locationBase,
  name: shieldedGardenName + ' Interior',
  battleArena: 'orchardSoil',
  image: shieldedGardenBG,
};

export const shieldedGardenLocation: GameLocation = {
  ...locationBase,
  name: shieldedGardenName,
  battleArena: 'orchardSoil',
  image: shieldedGardenExteriorBG,
};

export const taiKongLocations = [
  rampagingEliteLocation,
  hiddenSanctuaryLocation,
  caveAbodeLocation,
  spatialPassageLocation,
  solitaryTempleLocation,
  decrepitTempleLocation,
  ancientGardenLocation,
  masterAlchemistChamberLocation,
  sealedCraftingChamberLocation,
  crumbledFurnaceDenLocation,
  ripplingDistortionsLocation,
  qitherBeaconLocation,
  burningPlainsLocation,
  activeVolcanoZoneLocation,
  scorchedEarthLocation,
  auspiciousComplexLocation,
  untouchedOrchardLocation,
  qiSpringLocation,
  vastQitherLocation,
  foldingCoreQiLocation,
  echoingCallLocation,
  formationWorkshopLocation,
  oozingVitalityLocation,
  refogringArrayLocation,
  shrineRuinsLocation,
  craftingInstituteLocation,
  collapsedSectLocation,
  wanderersDenLocation,
  caveMuralLocation,
  tranquilGazeboLocation,
  hiddenWaterfallLocation,
  hiddenWaterfallBaseLocation,
  inheritanceGroundsLocation,
  inheritanceGroundsInteriorLocation,
  recluseAlchemyHutLocation,
  sectStorageRubbleLocation,
  endlessSinkholeLocation,
  endlessSinkholeExteriorLocation,
  endlessSinkholeInteriorLocation,
  shieldedGardenInteriorLocation,
  shieldedGardenLocation,
];
