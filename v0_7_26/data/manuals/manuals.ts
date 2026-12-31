import { ManualItem } from '../../types';
import { craneAtTheFordManual } from './sectManuals/craneAtTheFord';
import { eighthEldersPrimerOnJoiningStrikesManual } from './sectManuals/eighthEldersPrimerOnJoiningStrikes';
import { millstoneKickingFormsManual } from './sectManuals/millstoneKickingForms';
import { stepsOfTheEmptySleeveManual } from './sectManuals/stepsOfTheEmptySleeve';
import { unbrokenStrideBoxingManual } from './sectManuals/unbrokenStrideBoxing';
import { phoenixReversalManual } from './sectManuals/phoenixReversal';
import { turningHeelFootworkManual } from './sectManuals/turningHeelFootwork';
import { risingTortoiseFistManual } from './sectManuals/risingTortoiseFist';
import { goldenTigerStalkingFistManual } from './sectManuals/goldenTigerStalkingFist';
import { tortoiseGuardAndMantisClawManual } from './sectManuals/tortoiseGuardAndMantisClaw';
import { leiShinsThreeBeastFormsManual } from './sectManuals/leiShinsThreeBeastForms';
import { foldedSpaceFistManual } from './sectManuals/foldedSpaceFist';
import { thornspitterPlantingFormsManual } from './sectManuals/thornspitterPlantingForms';
import { rottingThornSporeArtManual } from './sectManuals/rottingThornSporeArt';
import { deepEarthBlossomArtsManual } from './sectManuals/deepEarthBlossomArts';
import { martyrLilySacrificialArtManual } from './sectManuals/martyrLilySacrificialArt';
import { ironthornEnclosureManual } from './sectManuals/ironthornEnclosure';
import { successiveFloweringMethodManual } from './sectManuals/successiveFloweringMethod';
import { blightSowingMethodManual } from './sectManuals/blightSowingMethod';
import { onRenewingTheSpiritRootstockManual } from './sectManuals/onRenewingTheSpiritRootstock';
import { venomCultivationBySeedManual } from './sectManuals/venomCultivationBySeed';
import { ironRoseThornGuardManual } from './sectManuals/ironRoseThornGuard';
import { fallowEarthCycleManual } from './sectManuals/fallowEarthCycle';
import { dongTiangsHeavenbloomCanonManual } from './sectManuals/dongTiangsHeavenbloomCanon';
import { ironGleaningMethodManual } from './sectManuals/ironGleaningMethod';
import { temperingByTheReturningEdgeManual } from './sectManuals/temperingByTheReturningEdge';
import { jinshuPuppetEncirclementManual } from './sectManuals/jinshuPuppetEncirclement';
import { pairedPuppetAndBladeManual } from './sectManuals/pairedPuppetAndBlade';
import { windShelterDisciplineManual } from './sectManuals/windShelterDiscipline';
import { stormInAStoneBowlManual } from './sectManuals/stormInAStoneBowl';
import { thunderVeilCrossingManual } from './sectManuals/thunderVeilCrossing';
import { rainAgainstTheGateManual } from './sectManuals/rainAgainstTheGate';
import { gildedMirrorBodyManual } from './sectManuals/gildedMirrorBody';
import { courtOfTheWaxingMoonManual } from './sectManuals/courtOfTheWaxingMoon';
import { heavenSealingFormsManual } from './sectManuals/heavenSealingForms';
import { orbitingHeavenWardManual } from './sectManuals/orbitingHeavenWard';
import { returningBloodCirculationManual } from './sectManuals/returningBloodCirculation';
import { heartbloodSpearFormsManual } from './sectManuals/heartbloodSpearForms';
import { seethingBloodCirculationManual } from './sectManuals/seethingBloodCirculation';
import { crucibleHeartScriptureManual } from './sectManuals/crucibleHeartScripture';
import { worldManuals } from './worldManuals';
import { heavensStorm } from './miscManuals/heavensStorm';
import { ashenBranding } from './miscManuals/ashenBranding';
import { wanderersPath } from './miscManuals/wanderersPath';

import { advancingFistManual } from './tutorialManuals/advancingFist';
import { twistedThornsManual } from './tutorialManuals/twistedThorns';
import { suddenSquallManual } from './tutorialManuals/suddenSquall';
import { lunarEmbraceManual } from './tutorialManuals/lunarEmbrace';
import { reAbsorbManual } from './tutorialManuals/reAbsorb';
import { dancingArmamentManual } from './tutorialManuals/dancingArmament';

export const tutorialManuals: ManualItem[] = [
  advancingFistManual,
  twistedThornsManual,
  suddenSquallManual,
  lunarEmbraceManual,
  reAbsorbManual,
  dancingArmamentManual,
];

export const sectManuals: ManualItem[] = [
  craneAtTheFordManual,
  eighthEldersPrimerOnJoiningStrikesManual,
  millstoneKickingFormsManual,
  stepsOfTheEmptySleeveManual,
  unbrokenStrideBoxingManual,
  phoenixReversalManual,
  turningHeelFootworkManual,
  risingTortoiseFistManual,
  goldenTigerStalkingFistManual,
  tortoiseGuardAndMantisClawManual,
  leiShinsThreeBeastFormsManual,
  foldedSpaceFistManual,
  thornspitterPlantingFormsManual,
  rottingThornSporeArtManual,
  deepEarthBlossomArtsManual,
  martyrLilySacrificialArtManual,
  ironthornEnclosureManual,
  successiveFloweringMethodManual,
  blightSowingMethodManual,
  onRenewingTheSpiritRootstockManual,
  venomCultivationBySeedManual,
  ironRoseThornGuardManual,
  fallowEarthCycleManual,
  dongTiangsHeavenbloomCanonManual,
  ironGleaningMethodManual,
  temperingByTheReturningEdgeManual,
  jinshuPuppetEncirclementManual,
  pairedPuppetAndBladeManual,
  windShelterDisciplineManual,
  stormInAStoneBowlManual,
  thunderVeilCrossingManual,
  rainAgainstTheGateManual,
  gildedMirrorBodyManual,
  courtOfTheWaxingMoonManual,
  heavenSealingFormsManual,
  orbitingHeavenWardManual,
  returningBloodCirculationManual,
  heartbloodSpearFormsManual,
  seethingBloodCirculationManual,
  crucibleHeartScriptureManual,
];

export const miscManuals: ManualItem[] = [
  heavensStorm,
  ashenBranding,
  wanderersPath,
];

export const manuals: ManualItem[] = [
  ...sectManuals,
  ...worldManuals,
  ...miscManuals,
  ...tutorialManuals,
];

export const manualsMap: { [key: string]: ManualItem } = manuals.reduce(
  function (map, obj) {
    map[obj.name] = obj;
    return map;
  },
  {},
);
