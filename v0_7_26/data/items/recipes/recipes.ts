import { hangingQuarryRecipes } from './misc/hangingQuarryRecipes';
import { festivalDumplingRecipe } from '../tutorialFestivalItems';
import { hollowSpineRecipes } from './misc/hollowSpineRecipes';
import { brokenDescentRecipes } from './misc/brokenDescentRecipes';
import { RecipeItem } from '../../../types/item';
import { threefoldFoundationRecipes } from './threefoldFoundation';
import { registerCraftingRecipes } from '../../../util/craftingRecipeRegistry';
import { battleTreasureRecipes } from './battleTreasureRecipes';
import {
  alchemyCompetitionRecipe,
  alchemyCompetitionRecipeIV,
} from './misc/alchemyCompetitionRecipe';
import { armourBlankRecipes } from './material/armourBlankRecipe';
import { armouryCoreRecipes } from './clothing/armouryCoreRecipe';
import { artefactBlankRecipes } from './material/artefactBlankRecipe';
import { auricArsenalRecipe } from './artefact/auricArsenalRecipe';
import { azuritePuppetRecipe } from './artefact/azuritePuppetRecipe';
import { barbedCuirassRecipes } from './clothing/barbedCuirassRecipe';
import { blossomfallRobeRecipe } from './clothing/blossomfallRobeRecipe';
import { boilingBreathPillRecipe } from './misc/boilingBreathPillRecipe';
import { bottleneckBreakthroughPillRecipes } from './misc/bottleneckBreakthroughPillRecipe';
import { vaultSlipCommissionRecipes } from './misc/vaultSlipCommissionRecipes';
import { cinderDeskTrialRecipe } from './misc/cinderDeskTrialRecipe';
import { suspensionRingTrialRecipe } from './misc/suspensionRingTrialRecipe';
import { reservoirCollarTrialRecipe } from './misc/reservoirCollarTrialRecipe';
import { brilliantPalanquinRecipe } from './mount/brilliantPalanquinRecipe';
import { brutalFistRobeRecipes } from './clothing/brutalFistRobeRecipe';
import { buzzingRuinsFormationRecipe } from './misc/buzzingRuinsFormationRecipe';
import { celestialTalonRecipe } from './artefact/celestialTalonRecipe';
import { changingTidesRecipe } from './artefact/changingTidesRecipe';
import { chaoxiKeyRecipes } from './mysticalKey/chaoxiKeyRecipe';
import { clothingBlankRecipes } from './material/clothingBlankRecipe';
import { progenitorSashRecipes } from './clothing/progenitorSashRecipes';
import { progenitorInsigniaRecipes } from './talisman/progenitorInsigniaRecipes';
import { compressedPlateRecipe } from './clothing/compressedPlateRecipe';
import { copperedgePillRecipes } from './pill/copperedgePillRecipe';
import { corrodingShadowConcoctionRecipes } from './concoction/corrodingShadowConcoctionRecipe';
import { bfConcoctionRecipes } from './concoction/bfConcoctionRecipes';
import { crimsonKnuckleWrapsRecipe } from './clothing/crimsonKnuckleWrapsRecipe';
import { cyclicSynthesisCauldronRecipe } from './cauldron/cyclicSynthesisCauldronRecipe';
import { distillationVialRecipes } from './material/distillationVialRecipe';
import { dragonFistWrapRecipes } from './clothing/dragonFistWrapRecipe';
import { dualitySphereRecipe } from './artefact/dualitySphereRecipe';
import { stillwaterMirrorRecipes } from './artefact/stillwaterMirrorRecipes';
import { prismaticTideMirrorRecipe } from './artefact/prismaticTideMirrorRecipe';
import { resonantTempestGongRecipe } from './mount/resonantTempestGongRecipe';
import { armouryBlessingTalismanRecipe } from './talisman/armouryBlessingTalismanRecipe';
import { arsenalResonanceRecipe } from './clothing/arsenalResonanceRecipe';
import { echoingWallRecipe } from './clothing/echoingWallRecipe';
import { eclipsePetalMantleRecipe } from './clothing/eclipsePetalMantleRecipe';
import { elixirRecipes } from './misc/elixirRecipe';
import {
  encounterTrialRecipe,
  encounterTrialRecipeIV,
  encounterTrialRecipeV,
  worthyTrialRecipes,
} from './misc/encounterTrialRecipe';
import { etherealArsenalCharmRecipe } from './talisman/etherealArsenalCharmRecipe';
import { flareRecipes } from './misc/flareRecipe';
import { floralTempestOrbRecipe } from './artefact/floralTempestOrbRecipe';
import { formationAnchorPCRecipe } from './artefact/formationAnchorRecipe';
import { flowTalismanRecipes } from './talisman/flowTalismanRecipe';
import { fragrantBlossomTalismanRecipes } from './talisman/fragrantBlossomTalismanRecipe';
import { gangtieKeyRecipes } from './mysticalKey/gangtieKeyRecipe';
import { goldenTigerGauntletsRecipe } from './clothing/goldenTigerGauntletsRecipe';
import { healingPillRecipes } from './pill/healingPillRecipe';
import { healthIncreaseRoomRecipes } from './misc/healthIncreaseRoomBlueprintRecipe';
import { heliolunarHeartstoneRecipe } from './talisman/heliolunarHeartstoneRecipe';
import { hemomancersSealRecipe } from './talisman/hemomancersSealRecipe';
import { huoKeyRecipes } from './mysticalKey/huoKeyRecipe';
import { innerFuryPillRecipes } from './pill/innerFuryPillRecipe';
import { ironskinPillRecipes } from './pill/ironskinPillRecipe';
import { jiaPlateRecipes } from './clothing/jiaPlateRecipe';
import { jiankangDistillationRecipe } from './material/jiankangDistillationRecipe';
import { jinKeyRecipes } from './mysticalKey/jinKeyRecipe';
import { legacyKeyRecipe } from './misc/legacyKeyRecipe';
import { lianjinBandolierRecipe } from './clothing/lianjinBandolierRecipe';
import { lingxiRecipes } from './misc/lingxiRecipes';
import { moonmeldDistillationRecipe } from './material/moonmeldDistillationRecipe';
import { morphicBladeRecipe } from './artefact/morphicBladeRecipe';
import { muKeyRecipes } from './mysticalKey/muKeyRecipe';
import { nightshadeRobeRecipes } from './clothing/nightshadeRobeRecipe';
import { petalGownRecipes } from './clothing/petalGownRecipe';
import { poolPillRecipes } from './pill/poolPillRecipe';
import { greaterPowerTalismanRecipes } from './talisman/powerTalismanRecipe';
import { pressureCauldronRecipe } from './cauldron/pressureCauldronRecipe';
import { pressureForgeCauldronRecipe } from './cauldron/pressureForgeCauldronRecipe';
import { discernmentCauldronRecipe } from './cauldron/discernmentCauldronRecipe';
import { pulseHealPillRecipes } from './pill/pulseHealPillRecipe';
import { recuperationPillRecipes } from './pill/recuperationPillRecipe';
import { regenPillRecipes } from './pill/regenPillRecipe';
import { riZhuKeyRecipes } from './mysticalKey/riZhuKeyRecipe';
import { sectDiscipleGarbRecipes } from './clothing/sectDiscipleGarbRecipe';
import { shadowFanRecipe } from './artefact/shadowFanRecipe';
import { shadowFuryTalismanRecipe } from './talisman/shadowFuryTalismanRecipe';
import { shadowPlateRecipe } from './clothing/shadowPlateRecipe';
import { shadowShroudRecipe } from './clothing/shadowShroudRecipe';
import { shroudedArcaneWandRecipe } from './artefact/shroudedArcaneWandRecipe';
import { shroudedForestWandRecipe } from './artefact/shroudedForestWandRecipe';
import { shuiKeyRecipes } from './mysticalKey/shuiKeyRecipe';
import { skyfallBowRecipe } from './artefact/skyfallBowRecipe';
import { soaringDisksRecipe } from './mount/soaringDisksRecipe';
import { thunderpealGongRecipes } from './mount/thunderpealGongRecipes';
import { stormlordRaimentRecipes } from './clothing/stormlordRaimentRecipe';
import { talismanBlankRecipes } from './material/talismanBlankRecipe';
import { thirstingFibersRecipe } from './material/thirstingFibersRecipe';
import { thousandYearArmourRecipe } from './clothing/thousandYearArmourRecipe';
import { thousandYearBladeRecipe } from './artefact/thousandYearBladeRecipe';
import { thundercallersFocusRecipe } from './talisman/thundercallersFocusRecipe';
import { thunderousBloodmistPlateRecipe } from './clothing/thunderousBloodmistPlateRecipe';
import { tuKeyRecipes } from './mysticalKey/tuKeyRecipe';
import { vitalPlateRecipes } from './clothing/vitalPlateRecipe';
import { yichanCenserRecipe } from './artefact/yichanCenserRecipe';
import { yichanChakramsRecipe } from './artefact/yichanChakramsRecipe';
import { yinyingDelverTalismanRecipes } from './talisman/yinyingDelverTalismanRecipe';
import { harmonyOfSteelAndSpirtRecipe } from './artefact/harmonyOfSteelAndSpiritRecipe';
import { snakingCorruptionRecipe } from './artefact/snakingCorruptionRecipe';
import { corruptDensityFormationRecipe } from './misc/corruptDensityFormationRecipe';
import { realmHuntersRegaliaRecipes } from './clothing/realmHuntersRegaliaRecipe';
import { thirdFangSpearRecipe } from './artefact/thirdFangSpearRecipe';
import { vialChargedCuirassRecipes } from './clothing/vialChargedCuirassRecipe';
import { breakerMalletRecipe } from './artefact/breakerMalletRecipe';
import { refinedSoulRecipes } from './misc/refinedSoulRecipe';
import { naturalElixirRecipes } from './misc/naturalElixirRecipe';
import { breakthroughItemRecipes } from './misc/breakthroughItemRecipe';
import { bandedInjectionVestRecipes } from './clothing/bandedInjectionVestRecipe';
import { entanglingConcoctionRecipes } from './concoction/entanglingConcoction';
import { boostPillRecipes } from './pill/boostPillRecipe';
import { barrierPillRecipes } from './pill/barrierPillRecipe';
import { barrierEffectivenessPillRecipes } from './pill/barrierEffectivenessPillRecipe';
import { fleshweavingDistillationRecipe } from './material/fleshweavingDistillationRecipe';
import { aegisDistillationRecipe } from './material/aegisDistillationRecipe';
import { furyDistillationRecipe } from './material/furyDistillationRecipe';
import { buildingFuryTalismanRecipes } from './talisman/buildingFuryTalismanRecipe';
import { critSurgeTalismanRecipes } from './talisman/critSurgeTalismanRecipe';
import { empowerTalismanRecipes } from './talisman/empowerTalismanRecipe';
import { healTalismanRecipes } from './talisman/healTalismanRecipe';
import { alchemicSynergyTalismanRecipe } from './talisman/alchemicSynergyTalismanRecipe';
import { protectionTalismanRecipes } from './talisman/protectionTalismanRecipe';
import { shieldTalismanRecipes } from './talisman/shieldTalismanRecipe';
import { exaltedMountainArmorRecipe } from './clothing/exaltedMountainArmorRecipe';
import { exaltedMountainCleaverRecipe } from './mount/exaltedMountainCleaverRecipe';
import { poisonedNeedleRecipe } from './artefact/poisonedNeedleRecipe';
import { toxicConcoctionRecipes } from './concoction/toxicConcoctionRecipe';
import { spiritRendConcoctionRecipes } from './concoction/spiritRendConcoctionRecipe';
import { bloodletConcoctionRecipes } from './concoction/bloodletConcoctionRecipe';
import { enfeeblingConcoctionRecipes } from './concoction/enfeeblingConcoctionRecipe';
import { dissolvingConcoctionRecipes } from './concoction/dissolvingConcoctionRecipe';
import { formationBeadRecipe } from './formationPart/formationBeadRecipe';
import { formationBellRecipe } from './formationPart/formationBellRecipe';
import { formationBladeRecipe } from './formationPart/formationBladeRecipe';
import { formationPoisonRecipe } from './formationPart/formationPoisonRecipe';
import { formationSpindleRecipe } from './formationPart/formationSpindleRecipe';
import { formationWardRecipe } from './formationPart/formationWardRecipe';
import { formationKnotRecipe } from './formationPart/formationKnotRecipe';
import { formationPrismRecipe } from './formationPart/formationPrismRecipe';
import { formationTaprootRecipe } from './formationPart/formationTaprootRecipe';
import { formationLotusRecipe } from './formationPart/formationLotusRecipe';
import {
  formationTonicRecipe,
  formationTonicVRecipe,
} from './formationPart/formationTonicMistRecipe';
import {
  formationShieldRecipe,
  formationShieldVRecipe,
} from './formationPart/formationShieldRecipe';
import { myriadCoreRecipe } from './artefact/myriadCoreRecipe';
import { myriadSpiritSlipRecipe } from './formationPart/myriadSpiritSlipRecipe';
import { myriadMirrorRecipe } from './formationPart/myriadMirrorRecipe';
import { inscriptionRobeRecipes } from './clothing/inscriptionRobeRecipe';
import { lingwenBrushRecipe } from './artefact/lingwenBrushRecipe';
import { redirectionTalismanRecipe } from './talisman/redirectionTalismanRecipe';
import { replicationTalismanRecipe } from './talisman/replicationTalismanRecipe';
import { runicBurstTalismanRecipe } from './talisman/runicBurstTalismanRecipe';
import { inscribedSlipRecipes } from './formationPart/inscribedSlipRecipe';
import { mysticalWispRecipe } from './material/mysticalWispRecipe';
import { destructionCycleKeyRecipe } from './mysticalKey/destructionCycleKeyRecipe';
import { protectionCycleKeyRecipe } from './mysticalKey/protectionCycleKeyRecipe';
import { marbledBoneRecipe } from './material/marbledBoneRecipe';
import { marbledClawRecipe } from './material/marbledClawRecipe';
import { marbledFurRecipe } from './material/marbledFurRecipe';
import { marbledHideRecipe } from './material/marbledHideRecipe';
import { marbledScaleRecipe } from './material/marbledScaleRecipe';
import { trueEchoingWallRecipe } from './clothing/trueEchoingWallRecipe';
import { orichalcumIngotRecipe } from './material/orichalcumIngotRecipe';
import { bloodMastersRegaliaRecipe } from './clothing/bloodMastersRegaliaRecipe';
import { blossomMastersRegaliaRecipe } from './clothing/blossomMastersRegaliaRecipe';
import { cloudMastersRegaliaRecipe } from './clothing/cloudMastersRegaliaRecipe';
import { celestialMastersRegaliaRecipe } from './clothing/celestialMastersRegaliaRecipe';
import { fistMastersRegaliaRecipe } from './clothing/fistMastersRegaliaRecipe';
import { weaponMastersRegaliaRecipe } from './clothing/weaponMastersRegaliaRecipe';
import { yichanVoulgeRecipe } from './artefact/yichanVoulgeRecipe';
import { impenetrableSphereTalismanRecipe } from './talisman/impenetrableSphereTalismanRecipe';
import { compressedArmourTalismanRecipe } from './talisman/compressedArmourTalismanRecipe';
import { mobileMeditationFormationRecipe } from './mount/mobileMeditationFormationRecipe';
import { replicationInjectionCauldronRecipe } from './cauldron/replicationInjectionCauldronRecipe';
import { shatterstrikeRecipe } from './artefact/shatterstrikeRecipe';
import { glacialMailRecipe } from './clothing/glacialMailRecipe';
import { voidRenewalTalismanRecipe } from './talisman/voidRenewalTalismanRecipe';
import { threadweaversAttireRecipe } from './clothing/threadweaversAttire';
import { steelthreadTelescopeCharmRecipe } from './talisman/steelthreadTelescopeCharm';
import { patternLoomNexusRecipe } from './artefact/patternLoomNexusRecipe';
import { crimsonResonanceTalismanRecipe } from './talisman/crimsonResonanceTalismanRecipe';
import { crystallineConduitRecipe } from './clothing/cystallineConduitRecipe';
import { coreExpulsionLauncherRecipe } from './artefact/coreExpulsionLauncherRecipe';
import { mountainLordPlateRecipe } from './clothing/mountainLordPlateRecipe';
import { stoneGardenSigilRecipe } from './talisman/stoneGardenSigilRecipe';
import { formationResonantRingRecipe } from './formationPart/formationResonantRingRecipe';
import { heavenflowTabletRecipe } from './formationPart/heavenflowTabletRecipe';
import { mountainStanceCoreRecipe } from './artefact/mountainStanceCoreRecipe';
import { celestialAscensionTalismanRecipe } from './talisman/celestialAscensionTalismanRecipe';
import { divinePlumageRaimentRecipe } from './clothing/divinePlumageRaimentRecipe';
import { crimsonPlumeSiphonRecipe } from './talisman/crimsonPlumeSiphonRecipe';
import { refinedPillarRemnantPillRecipes } from './pill/refinedPillarRemnantRecipe';
import { poolRegenPillRecipes } from './pill/poolRegenPillRecipe';
import { starflashRecipe } from './mount/starflashRecipe';
import { truesightCauldronRecipe } from './cauldron/truesightCauldronRecipe';
import { poolReagentRecipeV, poolReagentRecipeVI } from './pill/poolReagentRecipe';
import { craftedIntensityPillRecipes } from './pill/intensityPillRecipe';
import { craftedControlPillRecipes } from './pill/controlPillRecipe';
import { insightPillRecipes } from './pill/insightPillRecipe';
import { toxinCleansingPillRecipes } from './pill/toxinCleansingPillRecipe';
import { calmMindPillRecipe } from './pill/calmMindPillRecipe';
import { stellarFlameRecipe } from './misc/stellarFlameRecipe';
import { reagentRecipes } from './reagents/reagentRecipes';
import { surefootTalismanRecipes } from './talisman/surefootTalismanRecipe';
import { lingeringShardTalismanRecipes } from './talisman/lingeringShardTalismanRecipe';
import { greaterCloudTalismanRecipes } from './talisman/greaterCloudTalismanRecipe';
import { blossomSurgeTalismanRecipes } from './talisman/blossomSurgeTalismanRecipe';
import { dawnTalismanRecipes } from './talisman/dawnTalismanRecipe';
import { reinforcementTalismanRecipes } from './talisman/reinforcementTalismanRecipe';
import { purityTalismanRecipes } from './talisman/purityTalismanRecipe';
import { pillarShardRecipes } from './pillarShards/pillarShardRecipes';
import { infusedCauldronRecipe } from './artefact/infusedCauldronRecipe';
import { formationWhetstoneRecipe } from './formationPart/formationWhetstoneRecipe';
import { blastCauldronRecipes } from './cauldron/blastCauldronRecipe';
import { empoweredFusingCauldronRecipes } from './cauldron/empoweredFusingCauldronRecipe';
import { ragingQiCauldronRecipes } from './cauldron/ragingQiCauldronRecipe';
import { simplifiedInsertionCauldronRecipes } from './cauldron/simplifiedInsertionCauldronRecipe';
import { pureReinforcementCauldronRecipe } from './cauldron/pureReinforcementCauldronRecipe';
import { methodicalPathCauldronRecipe } from './cauldron/methodicalPathCauldron';
import { stellarFurnaceRecipe } from './cauldron/stellarFurnaceRecipe';
import { sublimeTutorialRecipes } from './misc/sublimeTutorialRecipes';
import { heavensGuardianArrayRecipe } from './artefact/heavensGuardianArrayRecipe';
import { volatileSynthesisRobesRecipe } from './clothing/volatileSynthesisRobesRecipe';
import { pickaxeHeadRecipes } from './misc/packaxeHeadRecipe';
import { flyingShipCoreRecipes } from './misc/flyingShipCoreRecipe';
import { formationReplacementPartRecipes } from './misc/formationReplacementPartRecipe';
import { remnantWillCauldronRecipes } from './cauldron/remnantWillCauldronRecipe';
import { skydrawnRemnantRecipes } from './clothing/skydrawnRemnantRecipe';
import { wovenRemnantRecipes } from './clothing/wovenRemnantRecipe';
import { remnantPlateRecipes } from './clothing/remnantPlateRecipe';
import { remnantSaberRecipes } from './artefact/remnantSaberRecipe';
import { qitherDaggerRecipe } from './artefact/qitherDaggerRecipe';
import { qiFloodCauldronRecipe } from './cauldron/qiFloodCauldronRecipe';
import { grudgePlateRecipe } from './clothing/grudgePlateRecipe';
import { ebbguardVestmentRecipe } from './clothing/ebbguardVestmentRecipe';
import { observerMountRecipes } from './mount/observerMountRecipes';
import { yieldHarvesterRecipes } from './device/yieldHarvesterRecipe';
import { speedHarvesterRecipes } from './device/speedHarvesterRecipe';
import { oreExtractorRecipes } from './device/oreExtractorRecipe';
import { dualInfuserDeviceRecipes } from './device/dualInfusedRecipe';
import { crystalRefinementRecipes } from './material/crystalRefinementRecipes';
import { dustRefinementRecipes } from './material/dustRefinementRecipes';
import { oilRefinementRecipes } from './material/oilRefinementRecipes';
import { vividBoneRecipe } from './material/vividBoneRecipe';
import { vividClawRecipe } from './material/vividClawRecipe';
import { vividFurRecipe } from './material/vividFurRecipe';
import { vividHideRecipe } from './material/vividHideRecipe';
import { vividScaleRecipe } from './material/vividScaleRecipe';
import { voidPlateRecipe } from './clothing/voidPlateRecipe';
import { voidRipperRecipe } from './artefact/voidRipperRecipe';
import { abyssalSealRecipe } from './talisman/abyssalSealRecipe';
import { voidShellRecipe } from './clothing/voidShellRecipe';
import { voidPressureShardRecipe } from './artefact/voidPressureShardRecipe';
import { voidCompressionCauldronRecipe } from './cauldron/voidCompressionCauldronRecipe';
import { sealedVesselCauldronRecipes } from './cauldron/sealedVesselCauldronRecipe';
import { featherLoomSkiffRecipe } from './mount/featherLoomSkiffRecipe';
import { resonantStoneSealRecipe } from './talisman/resonantStoneSealRecipe';
import { flourishingVeilRecipe } from './clothing/flourishingVeilRecipe';
import { ancientShardCoreRecipe } from './artefact/ancientShardCoreRecipe';
import { thornwrapBindingsRecipe } from './clothing/thornwrapBindingsRecipe';
import { bloodmoonVestmentRecipe } from './clothing/bloodmoonVestmentRecipe';
import { stormtemperedPlateRecipe } from './clothing/stormtemperedPlateRecipe';
import { stormwardPrismRecipe } from './artefact/stormwardPrismRecipe';
import { rotCycleSealRecipe } from './talisman/rotCycleSealRecipe';
import { bloodedCovenantSealRecipe } from './talisman/bloodedCovenantSealRecipe';
import { stormstepSealRecipe } from './talisman/stormstepSealRecipe';
import { thornbloomArsenalRecipe } from './artefact/thornbloomArsenalRecipe';
import { mysticalFragmentRecipe } from './material/mysticalFragmentRecipe';
import { edictKeyRecipe } from './mysticalKey/edictKeyRecipe';
import { directiveKeyRecipe } from './mysticalKey/directiveKeyRecipe';
import { rotaryBlendCauldronRecipe } from './cauldron/rotaryBlendCauldronRecipe';
import { yichanKamaRecipe } from './artefact/yichanKamaRecipe';
import { meteorTroopPlateRecipe } from './clothing/meteorTroopPlateRecipe';
import { soulMendingPillVIRecipe } from './pill/soulMendingPillRecipe';
import { sinewSteelingPillVIRecipe } from './pill/sinewSteelingPillRecipe';
import { stilledQiMortarPillVIRecipe } from './pill/stilledQiMortarPillRecipe';
import { bonePrecisionPillVIRecipe } from './pill/bonePrecisionPillRecipe';
import { hemostaticWardRecipe } from './talisman/hemostaticWardRecipe';
import { soulboneKnuckleSealRecipe } from './talisman/soulboneKnuckleSealRecipe';
import { frostDrinkerSigilRecipe } from './talisman/frostDrinkerSigilRecipe';
import { marrowCauldronRecipe } from './cauldron/marrowCauldronRecipe';
import { hundredfoldLensCauldronRecipe } from './cauldron/hundredfoldLensCauldronRecipe';
import { stilledQiCauldronRecipe } from './cauldron/stilledQiCauldronRecipe';
import { marionetteHeartRecipe } from './artefact/marionetteHeartRecipe';
import { heavensOrreryRecipe } from './artefact/heavensOrreryRecipe';
import { tyrantBloomFanRecipe } from './artefact/tyrantBloomFanRecipe';
import { soulShardStatPillRecipes } from './pill/soulShardStatPillRecipes';
import { temperedMarrowPillRecipes } from './pill/temperedMarrowPillRecipes';
import { forgeTemperCuirassRecipe } from './clothing/forgeTemperCuirassRecipe';
import { meteorfallMantleRecipe } from './clothing/meteorfallMantleRecipe';
import { stormcrestDrapeRecipe } from './clothing/stormcrestDrapeRecipe';
import { undyingBudRobeRecipe } from './clothing/undyingBudRobeRecipe';
import { marrowboundVestmentRecipe } from './clothing/marrowboundVestmentRecipe';
import { sinewBoundWrapsRecipe } from './clothing/sinewBoundWrapsRecipe';
import { tempestbloomOrbRecipe } from './artefact/tempestbloomOrbRecipe';
import { proteanBladeRecipe } from './artefact/proteanBladeRecipe';
import { gildedArsenalRecipe } from './artefact/gildedArsenalRecipe';
import { fatescribeBrushRecipe } from './artefact/fatescribeBrushRecipe';
import { solunarSphereRecipe } from './artefact/solunarSphereRecipe';
import { bloodfistWrapsRecipe } from './clothing/bloodfistWrapsRecipe';
import { eclipsebloomMantleRecipe } from './clothing/eclipsebloomMantleRecipe';
import { bloodstormPlateRecipe } from './clothing/bloodstormPlateRecipe';
import { dancingArsenalRecipe } from './clothing/dancingArsenalRecipe';
import { blossomruinRobeRecipe } from './clothing/blossomruinRobeRecipe';
import { pureLianjinBandolierRecipe } from './clothing/pureLianjinBandolierRecipe';
import { infusionVestRecipe } from './clothing/infusionVestRecipe';
import { goldfangGauntletsRecipe } from './clothing/goldfangGauntletsRecipe';
import { bladewallTalismanRecipe } from './talisman/bladewallTalismanRecipe';
import { celestialArsenalRecipe } from './talisman/celestialArsenalRecipe';
import { heliolunarEclipseheartRecipe } from './talisman/heliolunarEclipseheartRecipe';
import { thunderlordsFocusRecipe } from './talisman/thunderlordsFocusRecipe';
import { recursionTalismanRecipe } from './talisman/recursionTalismanRecipe';
import { bloodreignSealRecipe } from './talisman/bloodreignSealRecipe';
import { boundlessReinforcementCauldronRecipe } from './cauldron/boundlessReinforcementCauldronRecipe';
import { heavenwheelCauldronRecipe } from './cauldron/heavenwheelCauldronRecipe';
import { circulationPillRecipes } from './pill/circulationPillRecipe';
import { bloomwardFlareRecipes } from './misc/bloomwardFlareRecipe';
import { jadeBodyPillRecipes } from './pill/jadeBodyPillRecipe';
import { voidflashRecipe } from './mount/voidflashRecipe';
import { twistedShroudRecipe } from './clothing/twistedShroudRecipe';
import { sickeningConcoctionRecipes } from './concoction/sickeningConcoctionRecipe';
import { firecrackerBombRecipes } from './concoction/firecrackerBombRecipe';
import { shrapnelBombRecipes } from './concoction/shrapnelBombRecipe';
import { slowburnBombRecipes } from './concoction/slowburnBombRecipe';
import { quickfuseBombRecipes } from './concoction/quickfuseBombRecipe';
import { clusterBombRecipes } from './concoction/clusterBombRecipe';
import { incendiaryBombRecipes } from './concoction/incendiaryBombRecipe';
import { replenishmentPillRecipes } from './pill/replenishmentPillRecipe';
import { toxinExpellingPillRecipes } from './pill/toxinExpellingPillRecipe';
import { armamentEnhancementPillRecipes } from './pill/armamentEnhancementPillRecipe';
import { dragonsStormTalismanRecipe } from './talisman/dragonsStormTalismanRecipe';
import { lunarVaneRecipe } from './talisman/lunarVaneRecipe';
import { sinewBoundPlatingRecipe } from './clothing/sinewBoundPlatingRecipe';
import { lunarFeatherPlumeRecipe } from './clothing/lunarFeatherPlumeRecipe';
import { boneThroneRecipe } from './mount/boneThroneRecipe';
import { frigidSoulPillRecipe } from './pill/frigidSoulPillRecipe';
import { emergencyReservoirHarnessRecipe } from './clothing/emergencyReservoirHarnessRecipe';
import { nineFangRelayRecipe } from './artefact/nineFangRelayRecipe';
import { impactCondenserTalismanRecipe } from './talisman/impactCondenserTalismanRecipe';
import { celadonFlameCommissionRecipes } from './misc/celadonFlameCommissionRecipes';
import { explosivePillRecipe } from './pill/explosivePillRecipe';
import { ragingPillRecipe } from './pill/ragingPillRecipe';
import { emberflamePillRecipe } from './pill/emberflamePillRecipe';
import { flaringConcoctionRecipe } from './concoction/flaringConcoctionRecipe';
import { densityPillRecipe } from './pill/densityPillRecipe';
import { energyExpansionPillRecipe } from './pill/energyExpansionPillRecipe';
import { empoweringPillRecipe } from './pill/empoweringPillRecipe';
import { efficientImbuementPillRecipe } from './pill/efficientImbuementPillRecipe';
import { breakthroughRecipes } from './breakthrough/breakthroughRecipes';

export const recipes: RecipeItem[] = [
  ...hollowSpineRecipes,
  ...brokenDescentRecipes,
  ...hangingQuarryRecipes,
  ...battleTreasureRecipes,
  festivalDumplingRecipe,
  ...threefoldFoundationRecipes,
  ...armourBlankRecipes,
  ...clothingBlankRecipes,
  ...flowTalismanRecipes,
  ...fragrantBlossomTalismanRecipes,
  ...healingPillRecipes,
  ...innerFuryPillRecipes,
  ...jiaPlateRecipes,
  ...recuperationPillRecipes,
  ...regenPillRecipes,
  ...sectDiscipleGarbRecipes,
  ...talismanBlankRecipes,
  ...flareRecipes,
  ...worthyTrialRecipes,
  ...breakthroughRecipes,
  thousandYearBladeRecipe,
  thousandYearArmourRecipe,
  boilingBreathPillRecipe,
  ...vitalPlateRecipes,
  ...brutalFistRobeRecipes,
  ...artefactBlankRecipes,
  shroudedForestWandRecipe,
  celestialTalonRecipe,
  changingTidesRecipe,
  poisonedNeedleRecipe,
  ...ironskinPillRecipes,
  ...craftedIntensityPillRecipes,
  ...craftedControlPillRecipes,
  ...insightPillRecipes,
  ...toxinCleansingPillRecipes,
  calmMindPillRecipe,
  ...bottleneckBreakthroughPillRecipes,
  ...vaultSlipCommissionRecipes,
  jiankangDistillationRecipe,
  ...distillationVialRecipes,
  ...copperedgePillRecipes,
  ...pulseHealPillRecipes,
  ...elixirRecipes,
  ...greaterPowerTalismanRecipes,
  ...dragonFistWrapRecipes,
  ...barbedCuirassRecipes,
  ...petalGownRecipes,
  ...stormlordRaimentRecipes,
  ...nightshadeRobeRecipes,
  ...armouryCoreRecipes,
  skyfallBowRecipe,
  brilliantPalanquinRecipe,
  ...yinyingDelverTalismanRecipes,
  shadowPlateRecipe,
  shadowFanRecipe,
  ...huoKeyRecipes,
  ...jinKeyRecipes,
  ...muKeyRecipes,
  ...shuiKeyRecipes,
  ...tuKeyRecipes,
  echoingWallRecipe,
  yichanCenserRecipe,
  alchemyCompetitionRecipe,
  exaltedMountainArmorRecipe,
  exaltedMountainCleaverRecipe,
  legacyKeyRecipe,
  azuritePuppetRecipe,
  ...healthIncreaseRoomRecipes,
  ...lingxiRecipes,
  buzzingRuinsFormationRecipe,
  thirstingFibersRecipe,
  moonmeldDistillationRecipe,
  shadowShroudRecipe,
  shadowFuryTalismanRecipe,
  ...corrodingShadowConcoctionRecipes,
  ...bfConcoctionRecipes,
  ...toxicConcoctionRecipes,
  ...spiritRendConcoctionRecipes,
  ...bloodletConcoctionRecipes,
  ...enfeeblingConcoctionRecipes,
  ...dissolvingConcoctionRecipes,
  ...inscriptionRobeRecipes,
  ...inscribedSlipRecipes,
  explosivePillRecipe,
  ragingPillRecipe,
  emberflamePillRecipe,
  flaringConcoctionRecipe,
  lingwenBrushRecipe,
  infusedCauldronRecipe,
  redirectionTalismanRecipe,
  replicationTalismanRecipe,
  runicBurstTalismanRecipe,
  formationBeadRecipe,
  formationWhetstoneRecipe,
  formationBellRecipe,
  formationBladeRecipe,
  formationPoisonRecipe,
  formationTonicRecipe,
  formationTonicVRecipe,
  formationShieldRecipe,
  formationShieldVRecipe,
  formationResonantRingRecipe,
  formationSpindleRecipe,
  formationWardRecipe,
  formationKnotRecipe,
  formationPrismRecipe,
  formationTaprootRecipe,
  formationLotusRecipe,
  morphicBladeRecipe,
  etherealArsenalCharmRecipe,
  blossomfallRobeRecipe,
  floralTempestOrbRecipe,
  formationAnchorPCRecipe,
  hemomancersSealRecipe,
  crimsonKnuckleWrapsRecipe,
  dualitySphereRecipe,
  ...stillwaterMirrorRecipes,
  prismaticTideMirrorRecipe,
  resonantTempestGongRecipe,
  eclipsePetalMantleRecipe,
  goldenTigerGauntletsRecipe,
  auricArsenalRecipe,
  thundercallersFocusRecipe,
  thunderousBloodmistPlateRecipe,
  myriadCoreRecipe,
  myriadSpiritSlipRecipe,
  myriadMirrorRecipe,
  heavenflowTabletRecipe,
  shroudedArcaneWandRecipe,
  armouryBlessingTalismanRecipe,
  arsenalResonanceRecipe,
  harmonyOfSteelAndSpirtRecipe,
  snakingCorruptionRecipe,
  corruptDensityFormationRecipe,
  lianjinBandolierRecipe,
  ...chaoxiKeyRecipes,
  ...gangtieKeyRecipes,
  ...riZhuKeyRecipes,
  compressedPlateRecipe,
  heliolunarHeartstoneRecipe,
  yichanChakramsRecipe,
  soaringDisksRecipe,
  ...thunderpealGongRecipes,
  cyclicSynthesisCauldronRecipe,
  pressureCauldronRecipe,
  pressureForgeCauldronRecipe,
  discernmentCauldronRecipe,
  ...poolPillRecipes,
  alchemyCompetitionRecipeIV,
  encounterTrialRecipe,
  ...realmHuntersRegaliaRecipes,
  thirdFangSpearRecipe,
  ...vialChargedCuirassRecipes,
  breakerMalletRecipe,
  ...refinedSoulRecipes,
  ...naturalElixirRecipes,
  ...breakthroughItemRecipes,
  ...bandedInjectionVestRecipes,
  ...entanglingConcoctionRecipes,
  ...boostPillRecipes,
  ...barrierPillRecipes,
  encounterTrialRecipeIV,
  encounterTrialRecipeV,
  ...barrierEffectivenessPillRecipes,
  cinderDeskTrialRecipe,
  suspensionRingTrialRecipe,
  reservoirCollarTrialRecipe,
  fleshweavingDistillationRecipe,
  aegisDistillationRecipe,
  furyDistillationRecipe,
  ...buildingFuryTalismanRecipes,
  ...critSurgeTalismanRecipes,
  ...empowerTalismanRecipes,
  ...healTalismanRecipes,
  alchemicSynergyTalismanRecipe,
  ...protectionTalismanRecipes,
  ...shieldTalismanRecipes,
  mysticalWispRecipe,
  destructionCycleKeyRecipe,
  protectionCycleKeyRecipe,
  marbledBoneRecipe,
  marbledClawRecipe,
  marbledFurRecipe,
  marbledHideRecipe,
  marbledScaleRecipe,
  trueEchoingWallRecipe,
  orichalcumIngotRecipe,
  bloodMastersRegaliaRecipe,
  blossomMastersRegaliaRecipe,
  cloudMastersRegaliaRecipe,
  celestialMastersRegaliaRecipe,
  fistMastersRegaliaRecipe,
  weaponMastersRegaliaRecipe,
  yichanVoulgeRecipe,
  impenetrableSphereTalismanRecipe,
  compressedArmourTalismanRecipe,
  mobileMeditationFormationRecipe,
  replicationInjectionCauldronRecipe,
  shatterstrikeRecipe,
  glacialMailRecipe,
  voidRenewalTalismanRecipe,
  threadweaversAttireRecipe,
  steelthreadTelescopeCharmRecipe,
  patternLoomNexusRecipe,
  crimsonResonanceTalismanRecipe,
  crystallineConduitRecipe,
  coreExpulsionLauncherRecipe,
  mountainLordPlateRecipe,
  stoneGardenSigilRecipe,
  mountainStanceCoreRecipe,
  celestialAscensionTalismanRecipe,
  divinePlumageRaimentRecipe,
  crimsonPlumeSiphonRecipe,
  ...refinedPillarRemnantPillRecipes,
  ...poolRegenPillRecipes,
  starflashRecipe,
  truesightCauldronRecipe,
  poolReagentRecipeV,
  poolReagentRecipeVI,
  stellarFlameRecipe,
  ...reagentRecipes,
  ...surefootTalismanRecipes,
  ...lingeringShardTalismanRecipes,
  ...greaterCloudTalismanRecipes,
  ...blossomSurgeTalismanRecipes,
  ...dawnTalismanRecipes,
  ...reinforcementTalismanRecipes,
  ...purityTalismanRecipes,
  ...pillarShardRecipes,
  ...blastCauldronRecipes,
  ...empoweredFusingCauldronRecipes,
  ...ragingQiCauldronRecipes,
  ...simplifiedInsertionCauldronRecipes,
  stellarFurnaceRecipe,
  pureReinforcementCauldronRecipe,
  methodicalPathCauldronRecipe,
  ...sublimeTutorialRecipes,
  heavensGuardianArrayRecipe,
  volatileSynthesisRobesRecipe,
  ...pickaxeHeadRecipes,
  ...flyingShipCoreRecipes,
  ...formationReplacementPartRecipes,
  ...remnantWillCauldronRecipes,
  ...sealedVesselCauldronRecipes,
  ...skydrawnRemnantRecipes,
  ...wovenRemnantRecipes,
  ...remnantPlateRecipes,
  ...remnantSaberRecipes,
  densityPillRecipe,
  energyExpansionPillRecipe,
  empoweringPillRecipe,
  efficientImbuementPillRecipe,
  qitherDaggerRecipe,
  qiFloodCauldronRecipe,
  grudgePlateRecipe,
  ebbguardVestmentRecipe,
  ...observerMountRecipes,
  ...yieldHarvesterRecipes,
  ...speedHarvesterRecipes,
  ...oreExtractorRecipes,
  ...dualInfuserDeviceRecipes,
  // Life Flourishing: elevation recipes (Marbled → Vivid)
  vividBoneRecipe,
  vividClawRecipe,
  vividScaleRecipe,
  vividFurRecipe,
  vividHideRecipe,
  // Life Flourishing: refinement recipes (Vivid → Dust/Crystal/Oil)
  ...dustRefinementRecipes,
  ...crystalRefinementRecipes,
  ...oilRefinementRecipes,
  voidPlateRecipe,
  voidRipperRecipe,
  abyssalSealRecipe,
  voidShellRecipe,
  voidPressureShardRecipe,
  voidCompressionCauldronRecipe,
  // Life Flourishing: equipment recipes
  featherLoomSkiffRecipe,
  resonantStoneSealRecipe,
  flourishingVeilRecipe,
  ancientShardCoreRecipe,
  thornwrapBindingsRecipe,
  bloodmoonVestmentRecipe,
  stormtemperedPlateRecipe,
  stormwardPrismRecipe,
  rotCycleSealRecipe,
  bloodedCovenantSealRecipe,
  stormstepSealRecipe,
  thornbloomArsenalRecipe,
  rotaryBlendCauldronRecipe,
  yichanKamaRecipe,
  meteorTroopPlateRecipe,
  // Life Flourishing: Key Recipes
  mysticalFragmentRecipe,
  edictKeyRecipe,
  directiveKeyRecipe,
  // Life Flourishing: Soul Shard recipes
  soulMendingPillVIRecipe,
  sinewSteelingPillVIRecipe,
  stilledQiMortarPillVIRecipe,
  bonePrecisionPillVIRecipe,
  hemostaticWardRecipe,
  soulboneKnuckleSealRecipe,
  frostDrinkerSigilRecipe,
  marrowCauldronRecipe,
  hundredfoldLensCauldronRecipe,
  stilledQiCauldronRecipe,
  marionetteHeartRecipe,
  heavensOrreryRecipe,
  tyrantBloomFanRecipe,
  ...soulShardStatPillRecipes,
  ...temperedMarrowPillRecipes,
  forgeTemperCuirassRecipe,
  meteorfallMantleRecipe,
  stormcrestDrapeRecipe,
  undyingBudRobeRecipe,
  marrowboundVestmentRecipe,
  sinewBoundWrapsRecipe,
  // Perfected (LF-tier refined CF gear)
  tempestbloomOrbRecipe,
  proteanBladeRecipe,
  gildedArsenalRecipe,
  fatescribeBrushRecipe,
  solunarSphereRecipe,
  bloodfistWrapsRecipe,
  eclipsebloomMantleRecipe,
  bloodstormPlateRecipe,
  dancingArsenalRecipe,
  blossomruinRobeRecipe,
  pureLianjinBandolierRecipe,
  infusionVestRecipe,
  goldfangGauntletsRecipe,
  bladewallTalismanRecipe,
  celestialArsenalRecipe,
  heliolunarEclipseheartRecipe,
  thunderlordsFocusRecipe,
  recursionTalismanRecipe,
  bloodreignSealRecipe,
  boundlessReinforcementCauldronRecipe,
  heavenwheelCauldronRecipe,
  ...circulationPillRecipes,
  ...bloomwardFlareRecipes,
  ...jadeBodyPillRecipes,
  voidflashRecipe,
  twistedShroudRecipe,
  ...sickeningConcoctionRecipes,
  ...firecrackerBombRecipes,
  ...shrapnelBombRecipes,
  ...slowburnBombRecipes,
  ...quickfuseBombRecipes,
  ...clusterBombRecipes,
  ...incendiaryBombRecipes,
  ...replenishmentPillRecipes,
  ...toxinExpellingPillRecipes,
  ...armamentEnhancementPillRecipes,
  dragonsStormTalismanRecipe,
  lunarVaneRecipe,
  sinewBoundPlatingRecipe,
  lunarFeatherPlumeRecipe,
  emergencyReservoirHarnessRecipe,
  nineFangRelayRecipe,
  impactCondenserTalismanRecipe,
  boneThroneRecipe,
  frigidSoulPillRecipe,
  ...progenitorSashRecipes,
  ...progenitorInsigniaRecipes,
  ...celadonFlameCommissionRecipes,
];

registerCraftingRecipes(recipes);
