import { marchingFistDrumRecipes } from './battleTreasures/marchingFistDrum';
import { stormsteelRackRecipes } from './battleTreasures/stormsteelRack';
import { jadeSeedJarRecipes } from './battleTreasures/jadeSeedJar';
import { copperStormVaneRecipes } from './battleTreasures/copperStormVane';
import { turningSunDialRecipes } from './battleTreasures/turningSunDial';
import { coagulatingCupRecipes } from './battleTreasures/coagulatingCup';
import { barrierSiphonSealRecipes } from './battleTreasures/barrierSiphonSeal';
import { returningPulseLanternRecipes } from './battleTreasures/returningPulseLantern';
import { concordanceLensRecipes } from './battleTreasures/concordanceLens';
import { impactCatcherJarRecipes } from './battleTreasures/impactCatcherJar';
import { RecipeItem } from '../../types/item';

import { arcaneLilly } from './material/arcaneLilly';
import { arcWisp } from './material/arcWisp';
import { aureateCore } from './material/aureateCore';
import { constructCore } from './material/constructCore';
import { dualisticThreadCore } from './material/dualisticThreadCore';
import { dualityShard } from './material/dualityShard';
import { fluxForgedEssence } from './material/fluxForgedEssence';
import { forgePillPrimer } from './material/forgePillPrimer';
import { shardOfTheRuler, sigilOfTheRuler, vestigeOfTheRuler } from './material/fragmentOfTheRuler';
import { petalOfDevastation } from './material/petalOfDevastation';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
  voidEssenceCrystal,
} from './material/pressureEssenceCrystal';
import { primordialVoidSeed } from './material/primordialVoidSeed';
import { realmbreakerCoreMap } from './material/realmbreakerCore';
import { sanguineCrystal } from './material/sanguineCrystal';
import { shadowCoreMap } from './material/shadowCore';
import { whisperfrost } from './material/whisperfrost';
import { yinyingGlobule } from './material/yinyingGlobule';
import { armouryBlessingTalismanRecipe } from './recipes/talisman/armouryBlessingTalismanRecipe';
import { arsenalResonanceRecipe } from './recipes/clothing/arsenalResonanceRecipe';
import { auricArsenalRecipe } from './recipes/artefact/auricArsenalRecipe';
import { blossomfallRobeRecipe } from './recipes/clothing/blossomfallRobeRecipe';
import { compressedArmourTalismanRecipe } from './recipes/talisman/compressedArmourTalismanRecipe';
import { compressedPlateRecipe } from './recipes/clothing/compressedPlateRecipe';
import { corruptDensityFormationRecipe } from './recipes/misc/corruptDensityFormationRecipe';
import { crimsonKnuckleWrapsRecipe } from './recipes/clothing/crimsonKnuckleWrapsRecipe';
import { dualitySphereRecipe } from './recipes/artefact/dualitySphereRecipe';
import { eclipsePetalMantleRecipe } from './recipes/clothing/eclipsePetalMantleRecipe';
import { etherealArsenalCharmRecipe } from './recipes/talisman/etherealArsenalCharmRecipe';
import { floralTempestOrbRecipe } from './recipes/artefact/floralTempestOrbRecipe';
import { glacialMailRecipe } from './recipes/clothing/glacialMailRecipe';
import { goldenTigerGauntletsRecipe } from './recipes/clothing/goldenTigerGauntletsRecipe';
import { discernmentCauldronRecipe } from './recipes/cauldron/discernmentCauldronRecipe';
import { harmonyOfSteelAndSpirtRecipe } from './recipes/artefact/harmonyOfSteelAndSpiritRecipe';
import { heliolunarHeartstoneRecipe } from './recipes/talisman/heliolunarHeartstoneRecipe';
import { hemomancersSealRecipe } from './recipes/talisman/hemomancersSealRecipe';
import { lianjinBandolierRecipe } from './recipes/clothing/lianjinBandolierRecipe';
import { mobileMeditationFormationRecipe } from './recipes/mount/mobileMeditationFormationRecipe';
import { morphicBladeRecipe } from './recipes/artefact/morphicBladeRecipe';
import {
  poolPillRecipeI,
  poolPillRecipeII,
  poolPillRecipeIII,
  poolPillRecipeIV,
  poolPillRecipeV,
  poolPillRecipeVI,
} from './recipes/pill/poolPillRecipe';
import { pressureCauldronRecipe } from './recipes/cauldron/pressureCauldronRecipe';
import { replicationInjectionCauldronRecipe } from './recipes/cauldron/replicationInjectionCauldronRecipe';
import { shadowFuryTalismanRecipe } from './recipes/talisman/shadowFuryTalismanRecipe';
import { shadowShroudRecipe } from './recipes/clothing/shadowShroudRecipe';
import { shatterstrikeRecipe } from './recipes/artefact/shatterstrikeRecipe';
import { snakingCorruptionRecipe } from './recipes/artefact/snakingCorruptionRecipe';
import { threadweaversAttireRecipe } from './recipes/clothing/threadweaversAttire';
import { thundercallersFocusRecipe } from './recipes/talisman/thundercallersFocusRecipe';
import { thunderousBloodmistPlateRecipe } from './recipes/clothing/thunderousBloodmistPlateRecipe';
import { trueEchoingWallRecipe } from './recipes/clothing/trueEchoingWallRecipe';
import { barrierPillRecipeI, barrierPillRecipeII } from './recipes/pill/barrierPillRecipe';
import {
  barrierEffectivenessPillRecipeI,
  barrierEffectivenessPillRecipeII,
} from './recipes/pill/barrierEffectivenessPillRecipe';
import { copperedgePillIRecipe, copperedgePillIIRecipe } from './recipes/pill/copperedgePillRecipe';
import { pulseHealPillRecipeI, pulseHealPillRecipeII } from './recipes/pill/pulseHealPillRecipe';
import { boostPillIRecipes } from './recipes/pill/boostPillRecipe';
import { lesserShuiBlossom, shuiBlossom } from './material/shuiBlossom';
import { flaringYangBud } from './material/flaringYangBud';
import { coldIron } from './material/iron';
import { fruitIMap } from './fruit/fruits';
import { techniqueElements } from '../../types';
import { vialChargedCuirassIVRecipe } from './recipes/clothing/vialChargedCuirassRecipe';
import { emergencyReservoirHarnessRecipe } from './recipes/clothing/emergencyReservoirHarnessRecipe';
import { nineFangRelayRecipe } from './recipes/artefact/nineFangRelayRecipe';
import { impactCondenserTalismanRecipe } from './recipes/talisman/impactCondenserTalismanRecipe';
import { voidRenewalTalismanRecipe } from './recipes/talisman/voidRenewalTalismanRecipe';
import { yichanVoulgeRecipe } from './recipes/artefact/yichanVoulgeRecipe';
import { steelthreadTelescopeCharmRecipe } from './recipes/talisman/steelthreadTelescopeCharm';
import { patternLoomNexusRecipe } from './recipes/artefact/patternLoomNexusRecipe';
import { resonantCrystalFragment } from './material/resonantCrystalFragment';
import { crimsonResonanceTalismanRecipe } from './recipes/talisman/crimsonResonanceTalismanRecipe';
import { crystallineConduitRecipe } from './recipes/clothing/cystallineConduitRecipe';
import { coreExpulsionLauncherRecipe } from './recipes/artefact/coreExpulsionLauncherRecipe';
import { mountainCoreStone } from './material/mountainCoreStone';
import { mountainLordPlateRecipe } from './recipes/clothing/mountainLordPlateRecipe';
import { stoneGardenSigilRecipe } from './recipes/talisman/stoneGardenSigilRecipe';
import { mountainStanceCoreRecipe } from './recipes/artefact/mountainStanceCoreRecipe';
import { divinePlumeEssence } from './material/divinePlumeEssence';
import { celestialAscensionTalismanRecipe } from './recipes/talisman/celestialAscensionTalismanRecipe';
import { divinePlumageRaimentRecipe } from './recipes/clothing/divinePlumageRaimentRecipe';
import { crimsonPlumeSiphonRecipe } from './recipes/talisman/crimsonPlumeSiphonRecipe';
import {
  pillarRemnantDantian,
  pillarRemnantDigestion,
  pillarRemnantEyes,
  pillarRemnantFlesh,
  pillarRemnantMeridians,
  pillarRemnantMuscles,
} from './material/pillarRemnants';
import {
  refinedPillarRemnantDantianPillRecipe,
  refinedPillarRemnantDigestionPillRecipe,
  refinedPillarRemnantEyesPillRecipe,
  refinedPillarRemnantFleshPillRecipe,
  refinedPillarRemnantMeridiansPillRecipe,
  refinedPillarRemnantMusclesPillRecipe,
} from './recipes/pill/refinedPillarRemnantRecipe';
import { eonGlass } from './material/eonGlass';
import { poolRegenPillRecipeV, poolRegenPillRecipeVI } from './recipes/pill/poolRegenPillRecipe';
import { starflashRecipe } from './recipes/mount/starflashRecipe';
import { truesightCauldronRecipe } from './recipes/cauldron/truesightCauldronRecipe';
import { jadeiteNugget } from './material/jadeiteNugget';
import { poolReagentRecipeV, poolReagentRecipeVI } from './recipes/pill/poolReagentRecipe';
import { nebulaFern } from './material/nebulaFern';
import {
  stabalizingFunnelReagentIVRecipe,
  stabalizingFunnelReagentVRecipe,
  stabalizingFunnelReagentVIRecipe,
} from './recipes/reagents/stabalizingFunnelReagentRecipe';
import { voidLotus } from './material/voidLotus';
import {
  focusActionReagentIVRecipe,
  focusActionReagentVRecipe,
  focusActionReagentVIRecipe,
} from './recipes/reagents/focusActionReagentRecipe';
import { starryOrchid } from './material/starryOrchid';
import {
  delicateActionReagentIVRecipe,
  delicateActionReagentVRecipe,
  delicateActionReagentVIRecipe,
} from './recipes/reagents/delicateActionReagentRecipe';
import {
  aegisDistillation,
  fleshweavingDistillation,
  furyDistillation,
} from './material/distillations';
import {
  unstableToxinResistReagentVRecipe,
  unstableToxinResistReagentVIRecipe,
} from './recipes/reagents/unstableToxinResistReagentRecipe';
import {
  sacrificialControlReagentVRecipe,
  sacrificialControlReagentVIRecipe,
} from './recipes/reagents/sacrificialControlReagentRecipe';
import {
  sacrificialIntensityReagentVRecipe,
  sacrificialIntensityReagentVIRecipe,
} from './recipes/reagents/sacrificialIntensityReagentRecipe';
import { orichalcumIngot } from './material/orichalcumIngot';
import {
  greaterPowerTalismanVRecipe,
  greaterPowerTalismanVIRecipe,
} from './recipes/talisman/powerTalismanRecipe';
import { cosmicDroplet } from './material/cosmicDroplet';
import { enhanceRightRecipe } from './recipes/pillarShards/enhanceRightRecipe';
import { enhanceLeftRecipe } from './recipes/pillarShards/enhanceLeftRecipe';
import { pillarFragment } from './treasure/pillarFragment';
import { mergeAverageRecipe } from './recipes/pillarShards/mergeAverageRecipe';
import { mergeAverageOpposingRecipe } from './recipes/pillarShards/mergeAverageOpposingRecipe';
import { separatorRight } from './pillarShards/pc/channelling/jadeMine/separatorRight';
import { zhongRightRecipe } from './recipes/pillarShards/zhongRightRecipe';
import { separatorLeft } from './pillarShards/pc/channelling/jadeMine/separatorLeft';
import { zhongLeftRecipe } from './recipes/pillarShards/zhongLeftRecipe';
import { fenliFrontRecipe } from './recipes/pillarShards/fenliFrontRecipe';
import { redirectLeft } from './pillarShards/pc/channelling/jadeMine/redirectLeft';
import { fenliLeftRecipe } from './recipes/pillarShards/fenliLeftRecipe';
import { redirectRight } from './pillarShards/pc/channelling/jadeMine/redirectRight';
import { fenliRightRecipe } from './recipes/pillarShards/fenliRightRecipe';
import { lifeFoundationRecipe } from './recipes/pillarShards/lifeFoundationRecipe';
import { tSplitter } from './pillarShards/pc/channelling/jadeMine/tSplitter';
import { RonghuiRecipe } from './recipes/pillarShards/ronghuiRecipe';
import { infusedCauldronRecipe } from './recipes/artefact/infusedCauldronRecipe';
import { stellarFurnaceRecipe } from './recipes/cauldron/stellarFurnaceRecipe';
import { pureReinforcementCauldronRecipe } from './recipes/cauldron/pureReinforcementCauldronRecipe';
import { methodicalPathCauldronRecipe } from './recipes/cauldron/methodicalPathCauldron';
import { condensedQiElixirMap } from './elixir/condensedQiElixir';
import {
  dualInfuserDeviceIVRecipe,
  dualInfuserDeviceVRecipe,
  dualInfuserDeviceVIRecipe,
} from './recipes/device/dualInfusedRecipe';
import { yieldHarvesterVRecipe } from './recipes/device/yieldHarvesterRecipe';
import { speedHarvesterVRecipe } from './recipes/device/speedHarvesterRecipe';
import { voidShellRecipe } from './recipes/clothing/voidShellRecipe';
import { voidPressureShardRecipe } from './recipes/artefact/voidPressureShardRecipe';
import { voidCompressionCauldronRecipe } from './recipes/cauldron/voidCompressionCauldronRecipe';
import { voidRipperRecipe } from './recipes/artefact/voidRipperRecipe';
import { abyssalSealRecipe } from './recipes/talisman/abyssalSealRecipe';
import { voidPlateRecipe } from './recipes/clothing/voidPlateRecipe';
import { tempestPlumeCore } from './material/tempestPlumeCore';
import { colossusStoneHeart } from './material/colossusStoneHeart';
import { resonantCrystalCore } from './material/resonantCrystalCore';
import { prismaticCrystalCore } from './material/prismaticCrystalCore';
import { shroudWeaveCore } from './material/shroudWeaveCore';
import { fractureResonanceCore } from './material/fractureResonanceCore';
import { ancientPlumeCore } from './material/ancientPlumeCore';
import { monolithPrimeHeart } from './material/monolithPrimeHeart';
import { ancientTyphoonCore } from './material/ancientTyphoonCore';
import { featherLoomSkiffRecipe } from './recipes/mount/featherLoomSkiffRecipe';
import { thornbloomArsenalRecipe } from './recipes/artefact/thornbloomArsenalRecipe';
import { stormwardPrismRecipe } from './recipes/artefact/stormwardPrismRecipe';
import { ancientShardCoreRecipe } from './recipes/artefact/ancientShardCoreRecipe';
import { resonantStoneSealRecipe } from './recipes/talisman/resonantStoneSealRecipe';
import { rotCycleSealRecipe } from './recipes/talisman/rotCycleSealRecipe';
import { stormstepSealRecipe } from './recipes/talisman/stormstepSealRecipe';
import { bloodedCovenantSealRecipe } from './recipes/talisman/bloodedCovenantSealRecipe';
import { flourishingVeilRecipe } from './recipes/clothing/flourishingVeilRecipe';
import { thornwrapBindingsRecipe } from './recipes/clothing/thornwrapBindingsRecipe';
import { bloodmoonVestmentRecipe } from './recipes/clothing/bloodmoonVestmentRecipe';
import { stormtemperedPlateRecipe } from './recipes/clothing/stormtemperedPlateRecipe';
import { rotaryBlendCauldronRecipe } from './recipes/cauldron/rotaryBlendCauldronRecipe';
import { yichanKamaRecipe } from './recipes/artefact/yichanKamaRecipe';
import { meteorTroopPlateRecipe } from './recipes/clothing/meteorTroopPlateRecipe';
import { soulMarrow } from './material/soulMarrow';
import { soulMendingPillVIRecipe } from './recipes/pill/soulMendingPillRecipe';
import { spiritSinew } from './material/spiritSinew';
import { sinewSteelingPillVIRecipe } from './recipes/pill/sinewSteelingPillRecipe';
import { deadQiCrystal } from './material/deadQiCrystal';
import { stilledQiMortarPillVIRecipe } from './recipes/pill/stilledQiMortarPillRecipe';
import { soulboneSliver } from './material/soulboneSliver';
import { bonePrecisionPillVIRecipe } from './recipes/pill/bonePrecisionPillRecipe';
import { memoryGland } from './material/memoryGland';
import { hemostaticWardRecipe } from './recipes/talisman/hemostaticWardRecipe';
import { soulboneKnuckleSealRecipe } from './recipes/talisman/soulboneKnuckleSealRecipe';
import { frostDrinkerSigilRecipe } from './recipes/talisman/frostDrinkerSigilRecipe';
import { marrowCauldronRecipe } from './recipes/cauldron/marrowCauldronRecipe';
import { hundredfoldLensCauldronRecipe } from './recipes/cauldron/hundredfoldLensCauldronRecipe';
import { ossifiedMeridian } from './material/ossifiedMeridian';
import { stilledQiCauldronRecipe } from './recipes/cauldron/stilledQiCauldronRecipe';
import { marionetteHeartRecipe } from './recipes/artefact/marionetteHeartRecipe';
import { hollowCoreFragment } from './material/hollowCoreFragment';
import { heavensOrreryRecipe } from './recipes/artefact/heavensOrreryRecipe';
import { heartwoodPulp } from './material/heartwoodPulp';
import { tyrantBloomFanRecipe } from './recipes/artefact/tyrantBloomFanRecipe';
import {
  heartwoodVitalityPillRecipe,
  hollowCoreAcuityPillRecipe,
  boundWillPillRecipe,
  ossifiedConduitPillRecipe,
  hollowReservoirPillRecipe,
  glandularInsightPillRecipe,
} from './recipes/pill/soulShardStatPillRecipes';
import { forgeTemperCuirassRecipe } from './recipes/clothing/forgeTemperCuirassRecipe';
import { meteorfallMantleRecipe } from './recipes/clothing/meteorfallMantleRecipe';
import { stormcrestDrapeRecipe } from './recipes/clothing/stormcrestDrapeRecipe';
import { marrowboundVestmentRecipe } from './recipes/clothing/marrowboundVestmentRecipe';
import { sinewBoundWrapsRecipe } from './recipes/clothing/sinewBoundWrapsRecipe';
import { undyingBudRobeRecipe } from './recipes/clothing/undyingBudRobeRecipe';
import { twistedMatter } from './material/twistedMatter';
import { voidflashRecipe } from './recipes/mount/voidflashRecipe';
import { twistedShroudRecipe } from './recipes/clothing/twistedShroudRecipe';
import {
  vividBoneEssence,
  vividClawEssence,
  vividScaleEssence,
} from './material/refinedMonsterParts';
import { firmamentSeed } from './material/firmamentSeed';
import { coreZongshiIngot } from './material/zongshiIngot';
import { dragonSinew } from './material/dragonSinew';
import { lunarFeather } from './material/lunarFeather';
import { dragonsStormTalismanRecipe } from './recipes/talisman/dragonsStormTalismanRecipe';
import { lunarVaneRecipe } from './recipes/talisman/lunarVaneRecipe';
import { sinewBoundPlatingRecipe } from './recipes/clothing/sinewBoundPlatingRecipe';
import { lunarFeatherPlumeRecipe } from './recipes/clothing/lunarFeatherPlumeRecipe';
import { temperedMarrow } from './material/temperedMarrow';
import { temperedMarrowPillRecipes } from './recipes/pill/temperedMarrowPillRecipes';
import { prismaticTideMirrorRecipe } from './recipes/artefact/prismaticTideMirrorRecipe';
import { resonantTempestGongRecipe } from './recipes/mount/resonantTempestGongRecipe';
import { explosivePill } from './pills/craftingPills/explosivePill';
import { explosivePillRecipe } from './recipes/pill/explosivePillRecipe';
import { ragingPill } from './pills/craftingPills/ragingPill';
import { ragingPillRecipe } from './recipes/pill/ragingPillRecipe';
import { emberFlamePill } from './pills/combatPills/emberflamePill';
import { emberflamePillRecipe } from './recipes/pill/emberflamePillRecipe';
import { flaringConcoction } from './concoctions/flaringConcoction';
import { flaringConcoctionRecipe } from './recipes/concoction/flaringConcoctionRecipe';
import { taiKongReagentMap } from './pills/craftingReagents/taiKongReagent';
import { rigidWaxReagentRecipe } from './recipes/reagents/rigidWaxReagentRecipe';
import { maxHPPill } from './pills/consumablePills/maxHPPill';
import { densityPillRecipe } from './recipes/pill/densityPillRecipe';
import { maxQiPoolPill } from './pills/consumablePills/maxQiPoolPill';
import { powerPill } from './pills/consumablePills/powerPill';
import { artefactPowerPill } from './pills/consumablePills/artefactPowerPill';
import { energyExpansionPillRecipe } from './recipes/pill/energyExpansionPillRecipe';
import { empoweringPillRecipe } from './recipes/pill/empoweringPillRecipe';
import { efficientImbuementPillRecipe } from './recipes/pill/efficientImbuementPillRecipe';

export const researchableMap: Record<string, RecipeItem[]> = {
  // The auction house's marrow drop teaches the whole set of six body-refinement pills at once, so a
  // first win opens every stat and each win after it is another point to place.
  [temperedMarrow.name]: [
    ...temperedMarrowPillRecipes,
    ...marchingFistDrumRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [yinyingGlobule.name]: [snakingCorruptionRecipe, corruptDensityFormationRecipe],
  [shadowCoreMap.coreFormation.name]: [shadowShroudRecipe, shadowFuryTalismanRecipe],
  [fluxForgedEssence.name]: [morphicBladeRecipe, etherealArsenalCharmRecipe],
  [petalOfDevastation.name]: [
    blossomfallRobeRecipe,
    floralTempestOrbRecipe,
    ...jadeSeedJarRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [sanguineCrystal.name]: [
    hemomancersSealRecipe,
    crimsonKnuckleWrapsRecipe,
    ...coagulatingCupRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [dualityShard.name]: [
    dualitySphereRecipe,
    eclipsePetalMantleRecipe,
    ...turningSunDialRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [aureateCore.name]: [goldenTigerGauntletsRecipe, auricArsenalRecipe, dualInfuserDeviceIVRecipe],
  [arcWisp.name]: [
    thundercallersFocusRecipe,
    thunderousBloodmistPlateRecipe,
    ...copperStormVaneRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [arcaneLilly.name]: [
    lianjinBandolierRecipe,
    ...returningPulseLanternRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [pressureEssenceCrystal.name]: [
    compressedPlateRecipe,
    pressureCauldronRecipe,
    pureReinforcementCauldronRecipe,
    ...impactCatcherJarRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [shardOfTheRuler.name]: [heliolunarHeartstoneRecipe],
  [forgePillPrimer.name]: [poolPillRecipeIV],
  [constructCore.name]: [
    arsenalResonanceRecipe,
    armouryBlessingTalismanRecipe,
    harmonyOfSteelAndSpirtRecipe,
    ...stormsteelRackRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
    ...barrierSiphonSealRecipes.filter((recipe) => recipe.realm === 'coreFormation'),
  ],
  [realmbreakerCoreMap.coreFormation.name]: [vialChargedCuirassIVRecipe],
  [realmbreakerCoreMap.lifeFlourishing.name]: [
    emergencyReservoirHarnessRecipe,
    nineFangRelayRecipe,
    impactCondenserTalismanRecipe,
    ...marchingFistDrumRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...stormsteelRackRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...jadeSeedJarRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...copperStormVaneRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...turningSunDialRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...coagulatingCupRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...barrierSiphonSealRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...returningPulseLanternRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
    ...concordanceLensRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
  ],
  [nebulaFern.name]: [stabalizingFunnelReagentIVRecipe],
  [voidLotus.name]: [focusActionReagentIVRecipe],
  [starryOrchid.name]: [delicateActionReagentIVRecipe, discernmentCauldronRecipe],

  [vestigeOfTheRuler.name]: [trueEchoingWallRecipe, yichanVoulgeRecipe],
  [crushingEssenceCrystal.name]: [
    compressedArmourTalismanRecipe,
    mobileMeditationFormationRecipe,
    yieldHarvesterVRecipe,
    speedHarvesterVRecipe,
    ...impactCatcherJarRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
  ],
  [primordialVoidSeed.name]: [
    replicationInjectionCauldronRecipe,
    voidRenewalTalismanRecipe,
    dualInfuserDeviceVRecipe,
  ],
  [whisperfrost.name]: [shatterstrikeRecipe, glacialMailRecipe, methodicalPathCauldronRecipe],
  [dualisticThreadCore.name]: [
    threadweaversAttireRecipe,
    steelthreadTelescopeCharmRecipe,
    patternLoomNexusRecipe,
  ],
  [resonantCrystalFragment.name]: [
    crimsonResonanceTalismanRecipe,
    crystallineConduitRecipe,
    coreExpulsionLauncherRecipe,
    ...marchingFistDrumRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...stormsteelRackRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...jadeSeedJarRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...copperStormVaneRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...turningSunDialRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...coagulatingCupRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...barrierSiphonSealRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...returningPulseLanternRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
    ...concordanceLensRecipes.filter((recipe) => recipe.realm === 'pillarCreation'),
  ],
  [mountainCoreStone.name]: [
    mountainLordPlateRecipe,
    stoneGardenSigilRecipe,
    mountainStanceCoreRecipe,
  ],
  [divinePlumeEssence.name]: [
    celestialAscensionTalismanRecipe,
    divinePlumageRaimentRecipe,
    crimsonPlumeSiphonRecipe,
  ],
  [pillarRemnantDantian.name]: [refinedPillarRemnantDantianPillRecipe],
  [pillarRemnantDigestion.name]: [refinedPillarRemnantDigestionPillRecipe],
  [pillarRemnantFlesh.name]: [refinedPillarRemnantFleshPillRecipe],
  [pillarRemnantMuscles.name]: [refinedPillarRemnantMusclesPillRecipe],
  [pillarRemnantMeridians.name]: [refinedPillarRemnantMeridiansPillRecipe],
  [pillarRemnantEyes.name]: [refinedPillarRemnantEyesPillRecipe],
  [eonGlass.name]: [
    poolRegenPillRecipeV,
    starflashRecipe,
    truesightCauldronRecipe,
    fenliFrontRecipe,
    stellarFurnaceRecipe,
  ],
  [jadeiteNugget.name]: [poolReagentRecipeV],
  [fleshweavingDistillation.name]: [
    unstableToxinResistReagentVRecipe,
    stabalizingFunnelReagentVRecipe,
  ],
  [aegisDistillation.name]: [focusActionReagentVRecipe, delicateActionReagentVRecipe],
  [furyDistillation.name]: [sacrificialControlReagentVRecipe, sacrificialIntensityReagentVRecipe],
  [orichalcumIngot.name]: [greaterPowerTalismanVRecipe],
  [cosmicDroplet.name]: [
    enhanceRightRecipe,
    enhanceLeftRecipe,
    lifeFoundationRecipe,
    infusedCauldronRecipe,
  ],
  [pillarFragment.name]: [mergeAverageRecipe, mergeAverageOpposingRecipe],
  [separatorRight.name]: [zhongRightRecipe],
  [separatorLeft.name]: [zhongLeftRecipe],
  [redirectRight.name]: [fenliRightRecipe],
  [redirectLeft.name]: [fenliLeftRecipe],
  [tSplitter.name]: [RonghuiRecipe],

  [explosivePill.name]: [explosivePillRecipe],
  [ragingPill.name]: [ragingPillRecipe],
  [emberFlamePill.name]: [emberflamePillRecipe],
  [flaringConcoction.name]: [flaringConcoctionRecipe],
  [taiKongReagentMap.pillarCreation.name]: [rigidWaxReagentRecipe],

  [maxHPPill.name]: [densityPillRecipe],
  [maxQiPoolPill.name]: [energyExpansionPillRecipe],
  [powerPill.name]: [empoweringPillRecipe],
  [artefactPowerPill.name]: [efficientImbuementPillRecipe],

  [condensedQiElixirMap.bodyForging.name]: [poolPillRecipeI],
  [condensedQiElixirMap.meridianOpening.name]: [poolPillRecipeII],
  [condensedQiElixirMap.qiCondensation.name]: [poolPillRecipeIII],

  [condensedQiElixirMap.pillarCreation.name]: [poolPillRecipeV],
  [condensedQiElixirMap.lifeFlourishing.name]: [poolPillRecipeVI],

  [lesserShuiBlossom.name]: [barrierPillRecipeI, pulseHealPillRecipeI],
  [shuiBlossom.name]: [barrierPillRecipeII, pulseHealPillRecipeII],
  [flaringYangBud.name]: [barrierEffectivenessPillRecipeI, barrierEffectivenessPillRecipeII],
  [coldIron.name]: [copperedgePillIRecipe, copperedgePillIIRecipe],
  ...techniqueElements
    .filter((e) => e !== 'none')
    .reduce(
      (map, element) => {
        map[fruitIMap[element].name] = [boostPillIRecipes[element]];
        return map;
      },
      {} as Record<string, RecipeItem[]>,
    ),

  [voidEssenceCrystal.name]: [
    voidPlateRecipe,
    voidRipperRecipe,
    abyssalSealRecipe,
    voidShellRecipe,
    voidPressureShardRecipe,
    voidCompressionCauldronRecipe,
    dualInfuserDeviceVIRecipe,
    ...impactCatcherJarRecipes.filter((recipe) => recipe.realm === 'lifeFlourishing'),
  ],

  [ancientPlumeCore.name]: [featherLoomSkiffRecipe],
  [resonantCrystalCore.name]: [resonantStoneSealRecipe, resonantTempestGongRecipe],
  [tempestPlumeCore.name]: [flourishingVeilRecipe],
  [colossusStoneHeart.name]: [ancientShardCoreRecipe],
  [ancientTyphoonCore.name]: [thornwrapBindingsRecipe, bloodmoonVestmentRecipe],
  [shroudWeaveCore.name]: [rotCycleSealRecipe, bloodedCovenantSealRecipe],
  [fractureResonanceCore.name]: [stormtemperedPlateRecipe, stormwardPrismRecipe],
  [prismaticCrystalCore.name]: [hundredfoldLensCauldronRecipe, prismaticTideMirrorRecipe],
  [monolithPrimeHeart.name]: [stormstepSealRecipe, thornbloomArsenalRecipe],
  [sigilOfTheRuler.name]: [rotaryBlendCauldronRecipe, yichanKamaRecipe, meteorTroopPlateRecipe],

  // Soul Shard Delve recipes
  [soulMarrow.name]: [soulMendingPillVIRecipe, marrowboundVestmentRecipe],
  [spiritSinew.name]: [sinewSteelingPillVIRecipe, marionetteHeartRecipe, sinewBoundWrapsRecipe],
  [deadQiCrystal.name]: [
    stilledQiMortarPillVIRecipe,
    frostDrinkerSigilRecipe,
    meteorfallMantleRecipe,
  ],
  [soulboneSliver.name]: [
    bonePrecisionPillVIRecipe,
    soulboneKnuckleSealRecipe,
    forgeTemperCuirassRecipe,
  ],
  [memoryGland.name]: [
    hemostaticWardRecipe,
    marrowCauldronRecipe,
    boundWillPillRecipe,
    glandularInsightPillRecipe,
  ],
  [ossifiedMeridian.name]: [
    stilledQiCauldronRecipe,
    ossifiedConduitPillRecipe,
    stormcrestDrapeRecipe,
    undyingBudRobeRecipe,
  ],
  [hollowCoreFragment.name]: [
    heavensOrreryRecipe,
    hollowCoreAcuityPillRecipe,
    hollowReservoirPillRecipe,
  ],
  [heartwoodPulp.name]: [tyrantBloomFanRecipe, heartwoodVitalityPillRecipe],
  [twistedMatter.name]: [voidflashRecipe, twistedShroudRecipe],

  // Life Flourishing reagent/recipe research (LF analogs of the Pillar Creation keys)
  [vividScaleEssence.name]: [focusActionReagentVIRecipe, delicateActionReagentVIRecipe],
  [vividClawEssence.name]: [sacrificialControlReagentVIRecipe, sacrificialIntensityReagentVIRecipe],
  [vividBoneEssence.name]: [unstableToxinResistReagentVIRecipe, stabalizingFunnelReagentVIRecipe],
  [firmamentSeed.name]: [poolReagentRecipeVI, poolRegenPillRecipeVI],
  [coreZongshiIngot.name]: [greaterPowerTalismanVIRecipe],
  [dragonSinew.name]: [dragonsStormTalismanRecipe, sinewBoundPlatingRecipe],
  [lunarFeather.name]: [lunarVaneRecipe, lunarFeatherPlumeRecipe],
};
