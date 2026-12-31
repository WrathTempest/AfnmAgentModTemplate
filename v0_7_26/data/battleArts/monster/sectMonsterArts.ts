import type { BattleArt } from '../../../types/battleArt';
import { shizheSweepingCascade } from './shizhe/shizheSweepingCascade';
import { fuyunMeteorBarrage } from './fuyun/fuyunMeteorBarrage';
import { caojingRavagingFlurry } from './caojing/caojingRavagingFlurry';
import { azuriteOverseerFurnace } from './automaton/azuriteOverseerFurnace';
import { shujingShatteringWave } from './oscillator/shujingShatteringWave';
import { fengHaoStormfront } from './fengHao/fengHaoStormfront';
import { swarmlingNibble } from './jurenzai/swarmlingNibble';
import { ratascarRakingScratch } from './ratascar/ratascarRakingScratch';
import { ratascarScrabblingLeap } from './ratascar/ratascarScrabblingLeap';
import { gorashiHookedRend } from './gorashi/gorashiHookedRend';
import { gorashiFrenziedSweep } from './gorashi/gorashiFrenziedSweep';
import { xiaobuHornJab } from './xiaobu/xiaobuHornJab';
import { xiaobuTramplingCharge } from './xiaobu/xiaobuTramplingCharge';
import { shizheFlashingMandible } from './shizhe/shizheFlashingMandible';
import { shizheQiCascade } from './shizhe/shizheQiCascade';
import { jurenzaiHeavyMandible } from './jurenzai/jurenzaiHeavyMandible';
import { jurenzaiOpenBroodSacs } from './jurenzai/jurenzaiOpenBroodSacs';
import { leachongPiercingLimb } from './leachong/leachongPiercingLimb';
import { leachongLeafCamouflage } from './leachong/leachongLeafCamouflage';
import { fuyunRockShot } from './fuyun/fuyunRockShot';
import { fuyunFallingMeteor } from './fuyun/fuyunFallingMeteor';
import { quijianStarSpray } from './quijian/quijianStarSpray';
import { quijianSickeningPulse } from './quijian/quijianSickeningPulse';
import { shanwonuiShellBackedGore } from './shanwonui/shanwonuiShellBackedGore';
import { shanwonuiRetractAndKick } from './shanwonui/shanwonuiRetractAndKick';
import { xuanBianDivingClaw } from './xuanBian/xuanBianDivingClaw';
import { xuanBianSplittingScreech } from './xuanBian/xuanBianSplittingScreech';
import { houluIncineratingBreath } from './houlu/houluIncineratingBreath';
import { houluStokeTheBlaze } from './houlu/houluStokeTheBlaze';
import { feathzuiSnappingBeak } from './feathzui/feathzuiSnappingBeak';
import { feathzuiRallyingScreech } from './feathzui/feathzuiRallyingScreech';
import { awakenedBoulderRollingCrush } from './boulder/awakenedBoulderRollingCrush';
import { awakenedBoulderGroundShock } from './boulder/awakenedBoulderGroundShock';
import { keshuHookedScratch } from './keshu/keshuHookedScratch';
import { keshuShelteringRetreat } from './keshu/keshuShelteringRetreat';
import { maLingzhuGatheringStride } from './maLingzhu/maLingzhuGatheringStride';
import { maLingzhuBreakTheLine } from './maLingzhu/maLingzhuBreakTheLine';
import { hucaoTearingSnap } from './hucao/hucaoTearingSnap';
import { hucaoFeedingBite } from './hucao/hucaoFeedingBite';
import { geziKiteCirclingPeck } from './geziKite/geziKiteCirclingPeck';
import { geziKitePlungingDive } from './geziKite/geziKitePlungingDive';
import { caojingFuriousSnap } from './caojing/caojingFuriousSnap';
import { caojingGremlinFlurry } from './caojing/caojingGremlinFlurry';
import { shasheCrushingCoils } from './shashe/shasheCrushingCoils';
import { shasheSandVeil } from './shashe/shasheSandVeil';
import { shamenShellSmash } from './shamen/shamenShellSmash';
import { shamenArmouredCharge } from './shamen/shamenArmouredCharge';
import { zhiyanMiragePulse } from './zhiyan/zhiyanMiragePulse';
import { zhiyanDistortedSeconds } from './zhiyan/zhiyanDistortedSeconds';
import { lingfengSlicingWind } from './lingfeng/lingfengSlicingWind';
import { lingfengVenomousCrosswind } from './lingfeng/lingfengVenomousCrosswind';
import { stoneBeeSwarmingBite } from './stoneBee/stoneBeeSwarmingBite';
import { stoneBeeStingerRush } from './stoneBee/stoneBeeStingerRush';
import { azuritePistonStrike } from './automaton/azuritePistonStrike';
import { azuriteFurnaceVent } from './automaton/azuriteFurnaceVent';
import { yumaoFeatherGale } from './yumao/yumaoFeatherGale';
import { yumaoRadiantFeatherStorm } from './yumao/yumaoRadiantFeatherStorm';
import { linghuangSpunStrike } from './weaver/linghuangSpunStrike';
import { linghuangWovenSanctuary } from './weaver/linghuangWovenSanctuary';
import { shujingResonantSpike } from './oscillator/shujingResonantSpike';
import { shujingPhaseFracture } from './oscillator/shujingPhaseFracture';
import { tianshanRisingPeak } from './tianshan/tianshanRisingPeak';
import { tianshanCollapsingMountains } from './tianshan/tianshanCollapsingMountains';
import { baiXiongFrostedClaw } from './baiXiong/baiXiongFrostedClaw';
import { baiXiongIceBreakingLunge } from './baiXiong/baiXiongIceBreakingLunge';
import { daluHuoxinMoltenLash } from './dalu/daluHuoxinMoltenLash';
import { daluHuoxinMagmaFissure } from './dalu/daluHuoxinMagmaFissure';
import { baijinCirclingStrike } from './baijin/baijinCirclingStrike';
import { baijinCarrionDive } from './baijin/baijinCarrionDive';
import { fangxieConcealingLash } from './fangxie/fangxieConcealingLash';
import { fangxieHiddenAmbush } from './fangxie/fangxieHiddenAmbush';
import { fengHaoLightningBreath } from './fengHao/fengHaoLightningBreath';
import { fengHaoFreezingTempest } from './fengHao/fengHaoFreezingTempest';
import { huankaiSunderAntler } from './huankai/huankaiSunderAntler';
import { huankaiGougeAndSweep } from './huankai/huankaiGougeAndSweep';
import { luyinSnappingBite } from './luyin/luyinSnappingBite';
import { luyinDetachingTail } from './luyin/luyinDetachingTail';
import { shunyiCrushingMaul } from './shunyi/shunyiCrushingMaul';
import { shunyiCrushingEmbrace } from './shunyi/shunyiCrushingEmbrace';
import { azuritePressureSeal } from './automaton/azuritePressureSeal';
import { shujingCrystallineRenewal } from './oscillator/shujingCrystallineRenewal';
import { fengHaoStormMantle } from './fengHao/fengHaoStormMantle';
import { shizheUnbrokenCascade } from './shizhe/shizheUnbrokenCascade';
import { fuyunFallingConstellation } from './fuyun/fuyunFallingConstellation';
import { caojingHowlingStampede } from './caojing/caojingHowlingStampede';
import { azuriteEmergencyPressureNetwork } from './automaton/azuriteEmergencyPressureNetwork';
import { shujingResonanceCollapse } from './oscillator/shujingResonanceCollapse';
import { fengHaoStormOfThreeBreaths } from './fengHao/fengHaoStormOfThreeBreaths';

export const sectMonsterArts: BattleArt[] = [
  shizheSweepingCascade,
  fuyunMeteorBarrage,
  caojingRavagingFlurry,
  azuriteOverseerFurnace,
  shujingShatteringWave,
  fengHaoStormfront,
  swarmlingNibble,
  ratascarRakingScratch,
  ratascarScrabblingLeap,
  gorashiHookedRend,
  gorashiFrenziedSweep,
  xiaobuHornJab,
  xiaobuTramplingCharge,
  shizheFlashingMandible,
  shizheQiCascade,
  jurenzaiHeavyMandible,
  jurenzaiOpenBroodSacs,
  leachongPiercingLimb,
  leachongLeafCamouflage,
  fuyunRockShot,
  fuyunFallingMeteor,
  quijianStarSpray,
  quijianSickeningPulse,
  shanwonuiShellBackedGore,
  shanwonuiRetractAndKick,
  xuanBianDivingClaw,
  xuanBianSplittingScreech,
  houluIncineratingBreath,
  houluStokeTheBlaze,
  feathzuiSnappingBeak,
  feathzuiRallyingScreech,
  awakenedBoulderRollingCrush,
  awakenedBoulderGroundShock,
  keshuHookedScratch,
  keshuShelteringRetreat,
  maLingzhuGatheringStride,
  maLingzhuBreakTheLine,
  hucaoTearingSnap,
  hucaoFeedingBite,
  geziKiteCirclingPeck,
  geziKitePlungingDive,
  caojingFuriousSnap,
  caojingGremlinFlurry,
  shasheCrushingCoils,
  shasheSandVeil,
  shamenShellSmash,
  shamenArmouredCharge,
  zhiyanMiragePulse,
  zhiyanDistortedSeconds,
  lingfengSlicingWind,
  lingfengVenomousCrosswind,
  stoneBeeSwarmingBite,
  stoneBeeStingerRush,
  azuritePistonStrike,
  azuriteFurnaceVent,
  yumaoFeatherGale,
  yumaoRadiantFeatherStorm,
  linghuangSpunStrike,
  linghuangWovenSanctuary,
  shujingResonantSpike,
  shujingPhaseFracture,
  tianshanRisingPeak,
  tianshanCollapsingMountains,
  baiXiongFrostedClaw,
  baiXiongIceBreakingLunge,
  daluHuoxinMoltenLash,
  daluHuoxinMagmaFissure,
  baijinCirclingStrike,
  baijinCarrionDive,
  fangxieConcealingLash,
  fangxieHiddenAmbush,
  fengHaoLightningBreath,
  fengHaoFreezingTempest,
  huankaiSunderAntler,
  huankaiGougeAndSweep,
  luyinSnappingBite,
  luyinDetachingTail,
  shunyiCrushingMaul,
  shunyiCrushingEmbrace,
  azuritePressureSeal,
  shujingCrystallineRenewal,
  fengHaoStormMantle,
  shizheUnbrokenCascade,
  fuyunFallingConstellation,
  caojingHowlingStampede,
  azuriteEmergencyPressureNetwork,
  shujingResonanceCollapse,
  fengHaoStormOfThreeBreaths,
];
