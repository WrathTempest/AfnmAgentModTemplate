import type { BattleArt } from '../../../types/battleArt';
import type { BattleArtLoadout } from '../../../types/battle';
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

type BasicMonsterLoadout = Required<
  Pick<BattleArtLoadout, 'martial' | 'special'>
>;

export const sectMonsterLoadouts = {
  ratascar: {
    martial: ratascarRakingScratch,
    special: ratascarScrabblingLeap,
  },
  gorashi: {
    martial: gorashiHookedRend,
    special: gorashiFrenziedSweep,
  },
  xiaobu: {
    martial: xiaobuHornJab,
    special: xiaobuTramplingCharge,
  },
  shizhe: {
    martial: shizheFlashingMandible,
    special: shizheQiCascade,
  },
  jurenzai: {
    martial: jurenzaiHeavyMandible,
    special: jurenzaiOpenBroodSacs,
  },
  leachong: {
    martial: leachongPiercingLimb,
    special: leachongLeafCamouflage,
  },
  fuyun: {
    martial: fuyunRockShot,
    special: fuyunFallingMeteor,
  },
  quijian: {
    martial: quijianStarSpray,
    special: quijianSickeningPulse,
  },
  shanwonui: {
    martial: shanwonuiShellBackedGore,
    special: shanwonuiRetractAndKick,
  },
  xuanBian: {
    martial: xuanBianDivingClaw,
    special: xuanBianSplittingScreech,
  },
  houlu: {
    martial: houluIncineratingBreath,
    special: houluStokeTheBlaze,
  },
  feathzui: {
    martial: feathzuiSnappingBeak,
    special: feathzuiRallyingScreech,
  },
  boulder: {
    martial: awakenedBoulderRollingCrush,
    special: awakenedBoulderGroundShock,
  },
  keshu: {
    martial: keshuHookedScratch,
    special: keshuShelteringRetreat,
  },
  maLingzhu: {
    martial: maLingzhuGatheringStride,
    special: maLingzhuBreakTheLine,
  },
  hucao: {
    martial: hucaoTearingSnap,
    special: hucaoFeedingBite,
  },
  geziKite: {
    martial: geziKiteCirclingPeck,
    special: geziKitePlungingDive,
  },
  caojing: {
    martial: caojingFuriousSnap,
    special: caojingGremlinFlurry,
  },
  shashe: {
    martial: shasheCrushingCoils,
    special: shasheSandVeil,
  },
  shamen: {
    martial: shamenShellSmash,
    special: shamenArmouredCharge,
  },
  zhiyan: {
    martial: zhiyanMiragePulse,
    special: zhiyanDistortedSeconds,
  },
  lingfeng: {
    martial: lingfengSlicingWind,
    special: lingfengVenomousCrosswind,
  },
  stoneBee: {
    martial: stoneBeeSwarmingBite,
    special: stoneBeeStingerRush,
  },
  automaton: {
    martial: azuritePistonStrike,
    special: azuriteFurnaceVent,
  },
  yumao: {
    martial: yumaoFeatherGale,
    special: yumaoRadiantFeatherStorm,
  },
  weaver: {
    martial: linghuangSpunStrike,
    special: linghuangWovenSanctuary,
  },
  oscillator: {
    martial: shujingResonantSpike,
    special: shujingPhaseFracture,
  },
  tianshan: {
    martial: tianshanRisingPeak,
    special: tianshanCollapsingMountains,
  },
  baiXiong: {
    martial: baiXiongFrostedClaw,
    special: baiXiongIceBreakingLunge,
  },
  dalu: {
    martial: daluHuoxinMoltenLash,
    special: daluHuoxinMagmaFissure,
  },
  baijin: {
    martial: baijinCirclingStrike,
    special: baijinCarrionDive,
  },
  fangxie: {
    martial: fangxieConcealingLash,
    special: fangxieHiddenAmbush,
  },
  fengHao: {
    martial: fengHaoLightningBreath,
    special: fengHaoFreezingTempest,
  },
  huankai: {
    martial: huankaiSunderAntler,
    special: huankaiGougeAndSweep,
  },
  luyin: {
    martial: luyinSnappingBite,
    special: luyinDetachingTail,
  },
  shunyi: {
    martial: shunyiCrushingMaul,
    special: shunyiCrushingEmbrace,
  },
} satisfies Record<string, BasicMonsterLoadout>;

export const sectMonsterLeaderUtilities = {
  automaton: azuritePressureSeal,
  oscillator: shujingCrystallineRenewal,
  fengHao: fengHaoStormMantle,
} satisfies Partial<Record<keyof typeof sectMonsterLoadouts, BattleArt>>;

export const sectMonsterLeaderFinishers = {
  shizhe: shizheUnbrokenCascade,
  fuyun: fuyunFallingConstellation,
  caojing: caojingHowlingStampede,
  automaton: azuriteEmergencyPressureNetwork,
  oscillator: shujingResonanceCollapse,
  fengHao: fengHaoStormOfThreeBreaths,
} satisfies Partial<Record<keyof typeof sectMonsterLoadouts, BattleArt>>;
