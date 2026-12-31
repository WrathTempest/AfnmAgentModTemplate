import { guidingLightOrb, legacyOfWisdomOrb } from '../guidanceComprehension';
import { ninefoldPillarPill } from './consumablePills/ninefoldPillarPill';
import { fossilMarrowPills } from './consumablePills/fossilMarrowPill';
import { ninefoldReservoirPill } from './consumablePills/ninefoldReservoirPill';
import { allBarrierEffectivenessPills } from './combatPills/barrierEffectivenessPill';
import { allBarrierPills } from './combatPills/barrierPill';
import { allBoostPills } from './combatPills/boostPill';
import { allControlPills } from './craftingPills/controlPill';
import {
  copperedgePills,
  copperedgePillsPlus,
  copperedgePillsS,
} from './combatPills/copperedgePill';
import { crystalPressurizedPill } from './consumablePills/crystalPressurizedPill';
import { jadeVisagePill } from './consumablePills/jadeVisagePill';
import { sixfoldRecastingPill } from './consumablePills/sixfoldRecastingPill';
import { deadlyEyePills, mysticDeadlyEyePills } from './combatPills/deadlyEyePill';
import { ancientFlaringPills } from './combatPills/flaringPill';
import {
  ancientHealingPills,
  healingPills,
  healingPillsPlus,
  healingPillsS,
  mysticHealingPills,
} from './combatPills/healingPill';
import {
  innerFuryPills,
  innerFuryPillsPlus,
  innerFuryPillsS,
  mysticInnerFuryPills,
} from './combatPills/innerFuryPill';
import { allIntensityPills } from './craftingPills/intensityPill';
import {
  ironskinPills,
  ironskinPillsPlus,
  ironskinPillsS,
  mysticIronskinPills,
} from './combatPills/ironskinPill';
import { poolPills, poolPillsPlus, poolPillsS } from './craftingPills/poolPill';
import {
  ancientPulseHealPills,
  pulseHealPills,
  pulseHealPillsPlus,
  pulseHealPillsS,
} from './combatPills/pulseHealPill';
import { recuperationPills } from './recuperationPill';
import {
  ancientRegenPills,
  regenPills,
  regenPillsPlus,
  regenPillsS,
} from './combatPills/regenPill';
import { sublimeTrueAwakeningPill, trueAwakeningPill } from './trueAwakeningPill';
import { refinedPillarRemnants } from './consumablePills/refinedPillarRemnants';
import { poolRegenPills, poolRegenPillsPlus, poolRegenPillsS } from './craftingPills/poolRegenPill';
import { stabilityJades } from './craftingPills/stabilityJade';
import { barrierRegenJades } from './combatPills/barrierRegenJade';
import { insightPills } from './craftingPills/insightPill';
import { toxinCleansingPills } from './craftingPills/toxinCleansingPill';
import { allCalmMindPills } from './craftingPills/calmMindPill';
import { reagents } from './craftingReagents/reagents';
import { allSoulMendingPills } from './combatPills/soulMendingPill';
import { allSinewSteelingPills } from './combatPills/sinewSteelingPill';
import { allStilledQiMortarPills } from './craftingPills/stilledQiMortarPill';
import { allBonePrecisionPills } from './craftingPills/bonePrecisionPill';
import { soulShardStatPills } from './consumablePills/soulShardStatPills';
import { temperedMarrowPills } from './consumablePills/temperedMarrowPills';
import { denseToxinPills } from './combatPills/denseToxinPill';
import { allCirculationPills } from './combatPills/circulationPill';
import { bloomPhoenixPills } from './combatPills/bloomPhoenixPill';
import { allJadeBodyPills } from './combatPills/jadeBodyPill';
import { shiningPill } from './consumablePills/shiningPill';
import { emberFlamePills } from './combatPills/emberflamePill';
import { ragingPills } from './craftingPills/ragingPill';
import { explosivePills } from './craftingPills/explosivePill';
import { maxQiPoolPill } from './consumablePills/maxQiPoolPill';
import { powerPill } from './consumablePills/powerPill';
import { artefactPowerPill } from './consumablePills/artefactPowerPill';
import { maxHPPill } from './consumablePills/maxHPPill';
import { allReplenishmentPills } from './combatPills/barrierRegenPill';
import { allToxinExpellingPills } from './combatPills/toxinExpellingPill';
import { allArmamentEnhancementPills } from './combatPills/armamentEnhancementPill';
import { pillarTilePill } from './consumablePills/pillarTilePill';
import { earthveinPill } from './consumablePills/earthveinPill';
import { frigidSoulPills } from './craftingPills/frigidSoulPill';
import { threefoldFoundationPills } from './consumablePills/threefoldFoundation';

export const pills = [
  ...fossilMarrowPills,
  ninefoldPillarPill,
  ninefoldReservoirPill,
  ...denseToxinPills,
  ...healingPills,
  ...healingPillsPlus,
  ...healingPillsS,
  ...ancientHealingPills,
  ...innerFuryPills,
  ...innerFuryPillsPlus,
  ...poolPills,
  ...poolPillsPlus,
  ...poolPillsS,
  ...recuperationPills,
  ...regenPills,
  ...regenPillsPlus,
  ...ancientRegenPills,
  ...ironskinPills,
  ...ironskinPillsPlus,
  trueAwakeningPill,
  sublimeTrueAwakeningPill,
  crystalPressurizedPill,
  shiningPill,
  maxQiPoolPill,
  powerPill,
  artefactPowerPill,
  maxHPPill,
  pillarTilePill,
  earthveinPill,
  ...emberFlamePills,
  ...ragingPills,
  ...explosivePills,
  jadeVisagePill,
  sixfoldRecastingPill,
  ...ancientFlaringPills,
  ...allControlPills,
  ...allIntensityPills,
  ...insightPills,
  ...toxinCleansingPills,
  ...allCalmMindPills,
  ...copperedgePills,
  ...copperedgePillsPlus,
  ...copperedgePillsS,
  ...pulseHealPills,
  ...pulseHealPillsPlus,
  ...ancientPulseHealPills,
  ...deadlyEyePills,
  ...mysticDeadlyEyePills,
  ...mysticInnerFuryPills,
  ...mysticIronskinPills,
  ...mysticHealingPills,
  ...innerFuryPillsS,
  ...ironskinPillsS,
  ...pulseHealPillsS,
  ...regenPillsS,
  ...allBoostPills,
  ...allBarrierPills,
  ...allBarrierEffectivenessPills,
  ...refinedPillarRemnants,
  ...poolRegenPills,
  ...poolRegenPillsPlus,
  ...poolRegenPillsS,
  ...stabilityJades,
  ...barrierRegenJades,
  ...reagents,
  ...allSoulMendingPills,
  ...allSinewSteelingPills,
  ...allStilledQiMortarPills,
  ...allBonePrecisionPills,
  ...soulShardStatPills,
  ...temperedMarrowPills,
  ...allCirculationPills,
  ...bloomPhoenixPills,
  ...allJadeBodyPills,
  ...allReplenishmentPills,
  ...allToxinExpellingPills,
  ...allArmamentEnhancementPills,
  ...frigidSoulPills,
  ...threefoldFoundationPills,
  guidingLightOrb,
  legacyOfWisdomOrb,
];
