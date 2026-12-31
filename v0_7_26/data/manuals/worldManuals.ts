import { ManualItem } from '../../types';
import { ironFilingsGuardManual } from './worldManuals/ironFilingsGuard';
import { yuMaiRearguardDrillsManual } from './worldManuals/yuMaiRearguardDrills';
import { fourBladesInAccordManual } from './worldManuals/fourBladesInAccord';
import { yuMaiCoreDemolitionMethodManual } from './worldManuals/yuMaiCoreDemolitionMethod';
import { gatekeepersBladeArrayManual } from './worldManuals/gatekeepersBladeArray';
import { myriadEdgeForgingMethodManual } from './worldManuals/myriadEdgeForgingMethod';
import { recastingTheBrokenPuppetManual } from './worldManuals/recastingTheBrokenPuppet';
import { scatteredIronDartsManual } from './worldManuals/scatteredIronDarts';
import { roadWardensMistScreenManual } from './worldManuals/roadWardensMistScreen';
import { rollingSquallFormationManual } from './worldManuals/rollingSquallFormation';
import { returningThunderMethodManual } from './worldManuals/returningThunderMethod';
import { collectedFormsOfWindAndRainManual } from './worldManuals/collectedFormsOfWindAndRain';
import { eyeOfTheWinterGaleManual } from './worldManuals/eyeOfTheWinterGale';
import { stonepiercingRainManual } from './worldManuals/stonepiercingRain';
import { siegebreakingThunderArtManual } from './worldManuals/siegebreakingThunderArt';
import { mistwalkingFormsManual } from './worldManuals/mistwalkingForms';
import { dawnNeedlePrimerManual } from './worldManuals/dawnNeedlePrimer';
import { spinningThreadRodFormsManual } from './worldManuals/spinningThreadRodForms';
import { unfadingEmberScriptureManual } from './worldManuals/unfadingEmberScripture';
import { heavenlyAccumulationManual } from './worldManuals/heavenlyAccumulation';
import { twinLampResonanceManual } from './worldManuals/twinLampResonance';
import { twofoldArmourPiercingArtManual } from './worldManuals/twofoldArmourPiercingArt';
import { dawnToDuskRadiancePracticeManual } from './worldManuals/dawnToDuskRadiancePractice';
import { expandingHaloMeditationManual } from './worldManuals/expandingHaloMeditation';
import { caravanGuardsBloodOathManual } from './worldManuals/caravanGuardsBloodOath';
import { bloodScreenRearguardDrillManual } from './worldManuals/bloodScreenRearguardDrill';
import { suturingTheBloodChannelsManual } from './worldManuals/suturingTheBloodChannels';
import { bloodRenewalExercisesOfYuMaiManual } from './worldManuals/bloodRenewalExercisesOfYuMai';
import { brokenShaftBloodLanceManual } from './worldManuals/brokenShaftBloodLance';
import { burdenBearersIronBodyManual } from './worldManuals/burdenBearersIronBody';
import { floodPulseCirculationManual } from './worldManuals/floodPulseCirculation';
import { outerWatchBloodGuardManual } from './worldManuals/outerWatchBloodGuard';

export const bloodWorldManuals: ManualItem[] = [
  caravanGuardsBloodOathManual,
  bloodScreenRearguardDrillManual,
  suturingTheBloodChannelsManual,
  bloodRenewalExercisesOfYuMaiManual,
  brokenShaftBloodLanceManual,
  burdenBearersIronBodyManual,
  floodPulseCirculationManual,
  outerWatchBloodGuardManual,
];

export const weaponWorldManuals: ManualItem[] = [
  ironFilingsGuardManual,
  yuMaiRearguardDrillsManual,
  fourBladesInAccordManual,
  yuMaiCoreDemolitionMethodManual,
  gatekeepersBladeArrayManual,
  myriadEdgeForgingMethodManual,
  recastingTheBrokenPuppetManual,
  scatteredIronDartsManual,
];

export const cloudWorldManuals: ManualItem[] = [
  roadWardensMistScreenManual,
  rollingSquallFormationManual,
  returningThunderMethodManual,
  collectedFormsOfWindAndRainManual,
  eyeOfTheWinterGaleManual,
  stonepiercingRainManual,
  siegebreakingThunderArtManual,
  mistwalkingFormsManual,
];

export const celestialWorldManuals: ManualItem[] = [
  dawnNeedlePrimerManual,
  spinningThreadRodFormsManual,
  unfadingEmberScriptureManual,
  heavenlyAccumulationManual,
  twinLampResonanceManual,
  twofoldArmourPiercingArtManual,
  dawnToDuskRadiancePracticeManual,
  expandingHaloMeditationManual,
];

export const worldManuals: ManualItem[] = [
  ...bloodWorldManuals,
  ...weaponWorldManuals,
  ...cloudWorldManuals,
  ...celestialWorldManuals,
];
