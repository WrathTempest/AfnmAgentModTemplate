import { ravineTransportSeal } from '../../items/transportSeals/ravineTransportSeal';
import { strongholdBranchEstablished } from '../../quests/demonicStrongholdFlags';
import { marrowguardGong } from '../../items/battleTreasures/marrowguardGong';
import { mercyBell } from '../../items/battleTreasures/mercyBell';
import { bloodweftBanner } from '../../items/battleTreasures/bloodweftBanner';
import { anchoringTripod } from '../../items/battleTreasures/anchoringTripod';
import { hookedBronzeKite } from '../../items/battleTreasures/hookedBronzeKite';

import { FavourExchangeBuilding } from '../../../types/location';
import { energisedFusion } from '../../crafting/completionActions';
import { mountainActions } from '../../crafting/mountainActions';
import {
  bladeOfFirstMountain,
  bladeOfFirstMountainPlus,
} from '../../items/artefacts/bladeOfFirstMountain';
import {
  nineMountainHammer,
  nineMountainHammerPlus,
} from '../../items/artefacts/nineMountainHammer';
import { blueprints } from '../../items/blueprints/blueprints';
import { fleshMoldingPill } from '../../items/breakthrough/bodyForgingPill';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../items/breakthrough/bottleneck';
import { empoweredFusingCauldronMap } from '../../items/cauldron/empoweredFusingCauldron';
import { ragingQiCauldronMap } from '../../items/cauldron/ragingQiCauldron';
import { simplifiedInsertionCauldronMap } from '../../items/cauldron/simplifiedInsertionCauldron';
import { brutalFistRobeIV } from '../../items/clothing/brutalFistRobe';
import { outerDiscipleUniformMap } from '../../items/clothing/outerDiscipleUniform';
import { sectDiscipleGarbPlusMap } from '../../items/clothing/sectDiscipleGarb';
import { cycleOfNineArt } from '../../items/condensationArt/cycleOfNineArt';
import { growthTotemDevices } from '../../items/device/growthTotem';
import { spiritHarvesters } from '../../items/device/spiritHarvester';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { empoweringDensityFormationMap } from '../../items/formation/qiDensity/empoweringDensityFormation';
import { sectCraftingFlame } from '../../items/flames/sectCraftingFlame';
import { fruitsI, fruitsIII, fruitsIV } from '../../items/fruit/fruits';
import { strongholdTreasuryStock } from '../../quests/strongholdTreasury';
import { arcaneLilly } from '../../items/material/arcaneLilly';
import { nebulaFern } from '../../items/material/nebulaFern';
import { primordialVoidSeed } from '../../items/material/primordialVoidSeed';
import { trueflameOrchid } from '../../items/material/trueflameOrchid';
import { whisperfrost } from '../../items/material/whisperfrost';
import { yuheHerb } from '../../items/material/yuheHerb';
import { transportSwordMap } from '../../items/mount/transportSword';
import { controlPillMap } from '../../items/pills/craftingPills/controlPill';
import { intensityPillMap } from '../../items/pills/craftingPills/intensityPill';
import { poolPillMap } from '../../items/pills/craftingPills/poolPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import {
  skinOfGoldTalismanIII,
  skinOfGoldTalismanV,
} from '../../items/talisman/skinOfGoldTalisman';
import { outerDiscipleTalisman } from '../../items/talisman/outerDiscipleTalisman';
import { sectTransportSeal } from '../../items/transportSeals/sectTransportSeal';

export const sectFavourExchange: FavourExchangeBuilding = {
  kind: 'favourExchange',
  itemPool: {
    mundane: [],
    bodyForging: [
      ...fruitsI.map((e) => ({ name: e.name, stacks: 5 })),
      { name: bladeOfFirstMountain.name, stacks: 1 },
      { name: fleshMoldingPill.name, stacks: 1 },
      { name: transportSwordMap.bodyForging.name, stacks: 1 },
      { name: poolPillMap.bodyForging.name, stacks: 5 },
      { name: controlPillMap.bodyForging.name, stacks: 3 },
      { name: intensityPillMap.bodyForging.name, stacks: 3 },
      { name: recuperationPillMap.bodyForging.name, stacks: 5 },
      { name: simplifiedInsertionCauldronMap.bodyForging.name, stacks: 1 },
      { name: empoweredFusingCauldronMap.bodyForging.name, stacks: 1, valueModifier: 0.5 },
      { name: condensedQiElixirMap.bodyForging.name, stacks: 5 },
      { name: bottleneckBreakthroughPillMap.bodyForging.name, stacks: 1 },
      { name: bottleneckBreakthroughPillPlusMap.bodyForging.name, stacks: 1 },
      { name: empoweringDensityFormationMap.bodyForging.name, stacks: 1 },
      { name: energisedFusion.name, stacks: 1 },
      { name: sectCraftingFlame.name, stacks: 1, valueModifier: 0.1 },
      { name: outerDiscipleTalisman.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'bodyForging')
        .map((e) => ({ name: e.name, stacks: 1 })),
    ],
    meridianOpening: [
      { name: marrowguardGong.name, stacks: 1 },
      { name: mercyBell.name, stacks: 1 },
      ...fruitsI.map((e) => ({ name: e.name, stacks: 10 })),
      { name: bladeOfFirstMountainPlus.name, stacks: 1 },
      { name: transportSwordMap.meridianOpening.name, stacks: 1 },
      { name: poolPillMap.meridianOpening.name, stacks: 5 },
      { name: controlPillMap.meridianOpening.name, stacks: 3 },
      { name: intensityPillMap.meridianOpening.name, stacks: 3 },
      { name: recuperationPillMap.bodyForging.name, stacks: 5 },
      { name: recuperationPillMap.meridianOpening.name, stacks: 5 },
      { name: simplifiedInsertionCauldronMap.meridianOpening.name, stacks: 1 },
      { name: ragingQiCauldronMap.meridianOpening.name, stacks: 1 },
      { name: empoweredFusingCauldronMap.meridianOpening.name, stacks: 1 },
      { name: outerDiscipleUniformMap.meridianOpening.name, stacks: 1 },
      { name: condensedQiElixirMap.meridianOpening.name, stacks: 5 },
      { name: yuheHerb.name, stacks: 5, valueModifier: 5 },
      { name: empoweringDensityFormationMap.meridianOpening.name, stacks: 1 },
      { name: blueprints.find((e) => e.room.kind === 'healer')!.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'meridianOpening')
        .map((e) => ({ name: e.name, stacks: 1 })),
      { name: growthTotemDevices.meridianOpening.name, stacks: 1 },
      { name: spiritHarvesters.meridianOpening.name, stacks: 1 },
    ],
    qiCondensation: [
      { name: bloodweftBanner.name, stacks: 1 },
      { name: anchoringTripod.name, stacks: 1 },
      ...fruitsIII.map((e) => ({ name: e.name, stacks: 5 })),
      { name: transportSwordMap.qiCondensation.name, stacks: 1 },
      { name: poolPillMap.qiCondensation.name, stacks: 5 },
      { name: controlPillMap.qiCondensation.name, stacks: 3 },
      { name: intensityPillMap.qiCondensation.name, stacks: 3 },
      { name: recuperationPillMap.bodyForging.name, stacks: 5 },
      { name: recuperationPillMap.meridianOpening.name, stacks: 5 },
      { name: recuperationPillMap.qiCondensation.name, stacks: 5 },
      { name: simplifiedInsertionCauldronMap.qiCondensation.name, stacks: 1 },
      { name: ragingQiCauldronMap.qiCondensation.name, stacks: 1 },
      { name: empoweredFusingCauldronMap.qiCondensation.name, stacks: 1 },
      { name: outerDiscipleUniformMap.qiCondensation.name, stacks: 1 },
      { name: condensedQiElixirMap.qiCondensation.name, stacks: 5 },
      { name: sectTransportSeal.name, stacks: 3 },
      { name: nineMountainHammer.name, stacks: 1 },
      { name: cycleOfNineArt.name, stacks: 1 },
      { name: trueflameOrchid.name, stacks: 5, valueModifier: 5 },
      { name: empoweringDensityFormationMap.qiCondensation.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'qiCondensation')
        .map((e) => ({ name: e.name, stacks: 1 })),
      { name: growthTotemDevices.qiCondensation.name, stacks: 1 },
      { name: spiritHarvesters.qiCondensation.name, stacks: 1 },
      {
        name: skinOfGoldTalismanIII.name,
        stacks: 1,
      },
    ],
    coreFormation: [
      { name: hookedBronzeKite.name, stacks: 1 },
      ...fruitsIV.map((e) => ({ name: e.name, stacks: 5 })),
      { name: transportSwordMap.coreFormation.name, stacks: 1 },
      { name: poolPillMap.coreFormation.name, stacks: 5 },
      { name: controlPillMap.coreFormation.name, stacks: 3 },
      { name: intensityPillMap.coreFormation.name, stacks: 3 },
      { name: recuperationPillMap.bodyForging.name, stacks: 5 },
      { name: recuperationPillMap.meridianOpening.name, stacks: 5 },
      { name: recuperationPillMap.qiCondensation.name, stacks: 5 },
      { name: recuperationPillMap.coreFormation.name, stacks: 5 },
      { name: simplifiedInsertionCauldronMap.coreFormation.name, stacks: 1 },
      { name: ragingQiCauldronMap.coreFormation.name, stacks: 1 },
      { name: empoweredFusingCauldronMap.coreFormation.name, stacks: 1 },
      { name: condensedQiElixirMap.coreFormation.name, stacks: 5 },
      { name: sectTransportSeal.name, stacks: 9 },
      { name: arcaneLilly.name, stacks: 5, valueModifier: 15 },
      { name: nebulaFern.name, stacks: 5, valueModifier: 15 },
      { name: sectDiscipleGarbPlusMap.coreFormation.name, stacks: 1, valueModifier: 1 },
      { name: brutalFistRobeIV.name, stacks: 1, valueModifier: 1 },
      { name: empoweringDensityFormationMap.coreFormation.name, stacks: 1 },
      { name: nineMountainHammerPlus.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'coreFormation')
        .map((e) => ({ name: e.name, stacks: 1 })),
      { name: growthTotemDevices.coreFormation.name, stacks: 1 },
      { name: spiritHarvesters.coreFormation.name, stacks: 1 },
    ],
    pillarCreation: [
      { name: ravineTransportSeal.name, stacks: 12, condition: strongholdBranchEstablished },
      ...strongholdTreasuryStock('pillarCreation'),
      { name: transportSwordMap.pillarCreation.name, stacks: 1 },
      { name: poolPillMap.pillarCreation.name, stacks: 5 },
      { name: controlPillMap.pillarCreation.name, stacks: 3 },
      { name: intensityPillMap.pillarCreation.name, stacks: 3 },
      { name: recuperationPillMap.bodyForging.name, stacks: 5 },
      { name: recuperationPillMap.meridianOpening.name, stacks: 5 },
      { name: recuperationPillMap.qiCondensation.name, stacks: 5 },
      { name: recuperationPillMap.coreFormation.name, stacks: 5 },
      { name: recuperationPillMap.pillarCreation.name, stacks: 5 },
      { name: simplifiedInsertionCauldronMap.pillarCreation.name, stacks: 1 },
      { name: ragingQiCauldronMap.pillarCreation.name, stacks: 1 },
      { name: empoweredFusingCauldronMap.pillarCreation.name, stacks: 1 },
      { name: condensedQiElixirMap.pillarCreation.name, stacks: 5 },
      { name: sectTransportSeal.name, stacks: 9 },
      { name: whisperfrost.name, stacks: 5, valueModifier: 15 },
      { name: primordialVoidSeed.name, stacks: 5, valueModifier: 15 },
      { name: sectDiscipleGarbPlusMap.pillarCreation.name, stacks: 1, valueModifier: 1 },
      { name: empoweringDensityFormationMap.pillarCreation.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'pillarCreation')
        .map((e) => ({ name: e.name, stacks: 1 })),
      { name: growthTotemDevices.pillarCreation.name, stacks: 1 },
      { name: spiritHarvesters.pillarCreation.name, stacks: 1 },
      {
        name: skinOfGoldTalismanV.name,
        stacks: 1,
      },
    ],
    lifeFlourishing: [
      { name: recuperationPillMap.lifeFlourishing.name, stacks: 5 },
      { name: transportSwordMap.lifeFlourishing.name, stacks: 1 },
      { name: poolPillMap.lifeFlourishing.name, stacks: 5 },
      { name: controlPillMap.lifeFlourishing.name, stacks: 3 },
      { name: intensityPillMap.lifeFlourishing.name, stacks: 3 },
      { name: recuperationPillMap.lifeFlourishing.name, stacks: 5 },
      { name: sectTransportSeal.name, stacks: 9 },
      { name: empoweringDensityFormationMap.lifeFlourishing.name, stacks: 1 },
      ...mountainActions
        .filter((e) => e.realm === 'lifeFlourishing')
        .map((e) => ({ name: e.name, stacks: 1 })),
      { name: growthTotemDevices.lifeFlourishing.name, stacks: 1 },
      { name: spiritHarvesters.lifeFlourishing.name, stacks: 1 },
      ...strongholdTreasuryStock('lifeFlourishing'),
    ],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 0.55,
  refreshMonths: 3,
};
