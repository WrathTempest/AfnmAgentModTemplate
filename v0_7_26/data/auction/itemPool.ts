import { worldManuals } from '../manuals/worldManuals';
import { learnedManualFlag } from '../../util/flag';
import { purgingNeedleCaseRecipes } from '../items/battleTreasures/purgingNeedleCase';
import { puppetRelaySpindle } from '../items/battleTreasures/puppetRelaySpindle';
import { siegebreakerHammer } from '../items/battleTreasures/siegebreakerHammer';
import { lastLightPearl } from '../items/battleTreasures/lastLightPearl';


import { AuctionItemDef } from '../../types/auction';
import { Realm, realms } from '../../types/realm';
import { compressionAltarRoom } from '../house/compressionAltarRoom';
import { grandCaifengDressingChamberMap } from '../house/charismaRoom';
import { craftPerfectionRoomMap } from '../house/craftPerfectionRoom';
import { elementBoostRooms } from '../house/elementBoostRoom';
import { chenmaiBell, chenmaiBellPlus } from '../items/artefacts/chenmaiBell';
import { skyfallBowPlus } from '../items/artefacts/skyfallBow';
import { blueprintMap } from '../items/blueprints/blueprints';
import { boundlessReinforcementCauldronRecipe } from '../items/recipes/cauldron/boundlessReinforcementCauldronRecipe';
import { heavenwheelCauldronRecipe } from '../items/recipes/cauldron/heavenwheelCauldronRecipe';
import { tempestbloomOrbRecipe } from '../items/recipes/artefact/tempestbloomOrbRecipe';
import { proteanBladeRecipe } from '../items/recipes/artefact/proteanBladeRecipe';
import { gildedArsenalRecipe } from '../items/recipes/artefact/gildedArsenalRecipe';
import { fatescribeBrushRecipe } from '../items/recipes/artefact/fatescribeBrushRecipe';
import { solunarSphereRecipe } from '../items/recipes/artefact/solunarSphereRecipe';
import { bloodfistWrapsRecipe } from '../items/recipes/clothing/bloodfistWrapsRecipe';
import { eclipsebloomMantleRecipe } from '../items/recipes/clothing/eclipsebloomMantleRecipe';
import { bloodstormPlateRecipe } from '../items/recipes/clothing/bloodstormPlateRecipe';
import { dancingArsenalRecipe } from '../items/recipes/clothing/dancingArsenalRecipe';
import { blossomruinRobeRecipe } from '../items/recipes/clothing/blossomruinRobeRecipe';
import { pureLianjinBandolierRecipe } from '../items/recipes/clothing/pureLianjinBandolierRecipe';
import { infusionVestRecipe } from '../items/recipes/clothing/infusionVestRecipe';
import { goldfangGauntletsRecipe } from '../items/recipes/clothing/goldfangGauntletsRecipe';
import { bladewallTalismanRecipe } from '../items/recipes/talisman/bladewallTalismanRecipe';
import { celestialArsenalRecipe } from '../items/recipes/talisman/celestialArsenalRecipe';
import { heliolunarEclipseheartRecipe } from '../items/recipes/talisman/heliolunarEclipseheartRecipe';
import { thunderlordsFocusRecipe } from '../items/recipes/talisman/thunderlordsFocusRecipe';
import { recursionTalismanRecipe } from '../items/recipes/talisman/recursionTalismanRecipe';
import { bloodreignSealRecipe } from '../items/recipes/talisman/bloodreignSealRecipe';
import { blastCauldronMap } from '../items/cauldron/blastCauldron';
import { goldenInsightCauldronMap } from '../items/cauldron/goldenInsightCauldron';
import { reclamationCauldronMap } from '../items/cauldron/reclamationCauldron';
import { trueQiCauldronMap } from '../items/cauldron/trueQiCauldron';
import { armouryCoreIII, armouryCoreIV } from '../items/clothing/armouryCore';
import { barbedCuirassIII, barbedCuirassIV } from '../items/clothing/barbedCuirass';
import { bloodMastersRegalia } from '../items/clothing/bloodMastersRegalia';
import { blossomMastersRegalia } from '../items/clothing/blossomMastersRegalia';
import { brutalFistRobeIII, brutalFistRobePlusIII } from '../items/clothing/brutalFistRobe';
import { celestialMastersRegalia } from '../items/clothing/celestialMastersRegalia';
import { cloudMastersRegalia } from '../items/clothing/cloudMastersRegalia';
import { dragonFistWrapIII, dragonFistWrapIV } from '../items/clothing/dragonFistWrap';
import { fistMastersRegalia } from '../items/clothing/fistMastersRegalia';
import { jiaPlatePlusIV } from '../items/clothing/jiaPlate';
import { nightshadeRobeIII, nightshadeRobeIV } from '../items/clothing/nightshadeRobe';
import { petalGownIII, petalGownIV } from '../items/clothing/petalGown';
import { stormlordRaimentIII, stormlordRaimentIV } from '../items/clothing/stormlordRaiment';
import { vitalPlateIII, vitalPlatePlusIII } from '../items/clothing/vitalPlate';
import { weaponMastersRegalia } from '../items/clothing/weaponMastersRegalia';
import { asssertingFocus } from '../items/combatConsumables/formationParts/auctionParts/assertingFocus';
import { celestialAbsorbtion } from '../items/combatConsumables/formationParts/auctionParts/celestialAbsorbtion';
import { collectingPetals } from '../items/combatConsumables/formationParts/auctionParts/collectingPetals';
import { condensingFog } from '../items/combatConsumables/formationParts/auctionParts/condensingFog';
import { corruptingPool } from '../items/combatConsumables/formationParts/auctionParts/corruptingPool';
import { enhancedOperations } from '../items/combatConsumables/formationParts/auctionParts/enhancedOperations';
import { fierceGale } from '../items/combatConsumables/formationParts/auctionParts/fierceGale';
import { guidedFlow } from '../items/combatConsumables/formationParts/auctionParts/guidedFlow';
import { heavensAlign } from '../items/combatConsumables/formationParts/auctionParts/heavensAlign';
import { purifyingPool } from '../items/combatConsumables/formationParts/auctionParts/purifyingPool';
import { scrapAssembly } from '../items/combatConsumables/formationParts/auctionParts/scrapAssembly';
import { scrapWelding } from '../items/combatConsumables/formationParts/auctionParts/scrapWelding';
import { transformativePetals } from '../items/combatConsumables/formationParts/auctionParts/transformativePetals';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { allFruitIII, allFruitIV, allFruitV, allFruitVI } from '../items/fruit/fruits';
import { bodilyPerfectionFruit, timelessStarfruit } from '../items/fruit/lifespanFruit';
import { ancientArmourShardIII } from '../items/material/ancientShard';
import { arcaneLilly } from '../items/material/arcaneLilly';
import { congealedBloodDrop } from '../items/material/congealedBloodDrop';
import { shimmeringCopperite } from '../items/material/copper';
import {
  aegisDistillation,
  fleshweavingDistillation,
  furyDistillation,
} from '../items/material/distillations';
import { forgePillPrimer } from '../items/material/forgePillPrimer';
import { dragoneyeGold } from '../items/material/gold';
import { gravitysilk } from '../items/material/gravitySilk';
import { jiankangDistillation } from '../items/material/jiankang';
import { moonmeldDistillation } from '../items/material/moonmeldDistillation';
import { mysticalEcho, mysticalFragment, mysticalWisp } from '../items/material/mysticalEcho';
import { orichalcumIngot } from '../items/material/orichalcumIngot';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
  voidEssenceCrystal,
} from '../items/material/pressureEssenceCrystal';
import { primordialVoidSeed } from '../items/material/primordialVoidSeed';
import { resonanceQuartz } from '../items/material/resonanceQuartz';
import { spiritCoreMap } from '../items/material/spiritCore';
import { temperedMarrow } from '../items/material/temperedMarrow';
import { marrowCapUnspent } from '../items/pills/consumablePills/temperedMarrowPills';
import { starryOrchid } from '../items/material/starryOrchid';
import { trueflameOrchid } from '../items/material/trueflameOrchid';
import { whisperfrost } from '../items/material/whisperfrost';
import { witheringFiber } from '../items/material/witheringFiber';
import { coreZongshiIngot, zongshiIngot } from '../items/material/zongshiIngot';
import { soaringDisks } from '../items/mount/soaringDisks';
import { mysticControlPillMap } from '../items/pills/craftingPills/controlPill';
import { mysticDeadlyEyePillMap } from '../items/pills/combatPills/deadlyEyePill';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { mysticIntensityPillMap } from '../items/pills/craftingPills/intensityPill';
import { mysticIronskinPillMap } from '../items/pills/combatPills/ironskinPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { armouryCoreIIIRecipe } from '../items/recipes/clothing/armouryCoreRecipe';
import { barbedCuirassIIIRecipe } from '../items/recipes/clothing/barbedCuirassRecipe';
import { bloodMastersRegaliaRecipe } from '../items/recipes/clothing/bloodMastersRegaliaRecipe';
import { blossomMastersRegaliaRecipe } from '../items/recipes/clothing/blossomMastersRegaliaRecipe';
import { brilliantPalanquinRecipe } from '../items/recipes/mount/brilliantPalanquinRecipe';
import { celestialMastersRegaliaRecipe } from '../items/recipes/clothing/celestialMastersRegaliaRecipe';
import { cloudMastersRegaliaRecipe } from '../items/recipes/clothing/cloudMastersRegaliaRecipe';
import { cyclicSynthesisCauldronRecipe } from '../items/recipes/cauldron/cyclicSynthesisCauldronRecipe';
import { dragonFistWrapIIIRecipe } from '../items/recipes/clothing/dragonFistWrapRecipe';
import { fistMastersRegaliaRecipe } from '../items/recipes/clothing/fistMastersRegaliaRecipe';
import { impenetrableSphereTalismanRecipe } from '../items/recipes/talisman/impenetrableSphereTalismanRecipe';
import { nightshadeRobeIIIRecipe } from '../items/recipes/clothing/nightshadeRobeRecipe';
import { petalGownIIIRecipe } from '../items/recipes/clothing/petalGownRecipe';
import { soaringDisksRecipe } from '../items/recipes/mount/soaringDisksRecipe';
import { stormlordRaimentIIIRecipe } from '../items/recipes/clothing/stormlordRaimentRecipe';
import { weaponMastersRegaliaRecipe } from '../items/recipes/clothing/weaponMastersRegaliaRecipe';
import {
  blossomSurgeTalismanIII,
  blossomSurgeTalismanIV,
  blossomSurgeTalismanPlusIV,
  blossomSurgeTalismanV,
} from '../items/talisman/blossomSurgeTalisman';
import {
  basicCloudTalismanIV,
  basicCloudTalismanV,
  greaterCloudTalismanIII,
  greaterCloudTalismanIV,
  greaterCloudTalismanPlusIV,
  greaterCloudTalismanV,
} from '../items/talisman/cloudTalisman';
import {
  dawnTalismanIII,
  dawnTalismanIV,
  dawnTalismanPlusIV,
  dawnTalismanV,
} from '../items/talisman/dawnTalisman';
import {
  lingeringShardTalismanIII,
  lingeringShardTalismanIV,
  lingeringShardTalismanPlusIV,
  lingeringShardTalismanV,
  metalShardTalismanIV,
  metalShardTalismanV,
} from '../items/talisman/metalShardTalisman';
import {
  purityTalismanIII,
  purityTalismanIV,
  purityTalismanPlusIV,
  purityTalismanV,
} from '../items/talisman/purityTalisman';
import {
  reinforcementTalismanIII,
  reinforcementTalismanIV,
  reinforcementTalismanPlusIV,
  reinforcementTalismanV,
} from '../items/talisman/reinforcementTalisman';
import {
  surefootTalismanIII,
  surefootTalismanIV,
  surefootTalismanPlusIV,
  surefootTalismanV,
} from '../items/talisman/surefootTalisman';
import { crystalsIV, crystalsV } from '../items/technique/crystal';
import { corruptKeys } from '../mysticalRegion/keys/corruptKey';
import { fiveColourKey, fiveColourVKey } from '../mysticalRegion/keys/fiveColourKey';
import { pillarStabilizer } from '../items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { tSplitter } from '../items/pillarShards/pc/channelling/jadeMine/tSplitter';
import { redirectLeft } from '../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { calmMindPillRecipe } from '../items/recipes/pill/calmMindPillRecipe';
import {
  toxinCleansingPillRecipeIII,
  toxinCleansingPillRecipeIV,
  toxinCleansingPillRecipeV,
  toxinCleansingPillRecipeVI,
} from '../items/recipes/pill/toxinCleansingPillRecipe';
import {
  gamblersReagentIIIRecipe,
  gamblersReagentVIRecipe,
  gamblersReagentVRecipe,
} from '../items/recipes/reagents/gamblersReagentRecipe';
import {
  empoweredCritReagentIIIRecipe,
  empoweredCritReagentVIRecipe,
  empoweredCritReagentVRecipe,
} from '../items/recipes/reagents/empoweredCritReagentRecipe';
import { riskyGambitReagentIVRecipe } from '../items/recipes/reagents/riskyGambitReagentRecipe';
import { focusedCritReagentIVRecipe } from '../items/recipes/reagents/focusedCritReagentRecipe';
import { blossomSurgeTalismanIIIRecipe } from '../items/recipes/talisman/blossomSurgeTalismanRecipe';
import { dawnTalismanIIIRecipe } from '../items/recipes/talisman/dawnTalismanRecipe';
import { greaterCloudTalismanIIIRecipe } from '../items/recipes/talisman/greaterCloudTalismanRecipe';
import { lingeringShardTalismanIIIRecipe } from '../items/recipes/talisman/lingeringShardTalismanRecipe';
import { purityTalismanIIIRecipe } from '../items/recipes/talisman/purityTalismanRecipe';
import { reinforcementTalismanIIIRecipe } from '../items/recipes/talisman/reinforcementTalismanRecipe';
import { surefootTalismanIIIRecipe } from '../items/recipes/talisman/surefootTalismanRecipe';
import { upgradeJadeV, upgradeJadeVI } from '../items/upgradeJade';
import { spreadOut } from '../items/pillarShards/pc/channelling/jadeMine/spreadOut';
import {
  blastCauldronIIIRecipe,
  blastCauldronIVRecipe,
  blastCauldronVRecipe,
  blastCauldronVIRecipe,
} from '../items/recipes/cauldron/blastCauldronRecipe';
import { projectionShard } from '../items/pillarShards/pc/absorbers/trader/projectionShard';
import { qiInfuserDevices } from '../items/device/qiInfuser';
import { vitaGrowthTotemDevices } from '../items/device/vitaGrowthTotem';
import {
  yieldHarvesterIIIRecipe,
  yieldHarvesterIVRecipe,
  yieldHarvesterVIRecipe,
} from '../items/recipes/device/yieldHarvesterRecipe';
import {
  speedHarvesterIIIRecipe,
  speedHarvesterIVRecipe,
  speedHarvesterVIRecipe,
} from '../items/recipes/device/speedHarvesterRecipe';
import { dualInfuserDeviceIIIRecipe } from '../items/recipes/device/dualInfusedRecipe';
import { flowTalismanIV, flowTalismanV } from '../items/talisman/flowTalisman';
import {
  fragrantBlossomTalismanIV,
  fragrantBlossomTalismanV,
} from '../items/talisman/fragrantBlossomTalisman';
import { torrentSchema } from '../items/pillarPatterns/torrentSchema';
import { luXiansLadder } from '../items/pillarPatterns/luXiansLadder';
import { mandateKey } from '../mysticalRegion/keys/mandateKey';
import { decreeKey } from '../mysticalRegion/keys/decreeKey';
import { skybornePearl } from '../items/material/skybornePearl';
import { undyingHeartbloom } from '../items/material/undyingHeartbloom';
import { firmamentSeed } from '../items/material/firmamentSeed';
import {
  toxinExpellingPillRecipeIII,
  toxinExpellingPillRecipeIV,
  toxinExpellingPillRecipeV,
  toxinExpellingPillRecipeVI,
} from '../items/recipes/pill/toxinExpellingPillRecipe';
import { heavenDefiantSchema } from '../items/pillarPatterns/heavenDefiantSchema';
import { craftingTechniqueItemsMap } from '../items/technique/craftingTechniques';
import {
  esotericFusion,
  esotericRefinement,
  esotericInfusion,
  esotericConvergence,
  distillation,
} from '../crafting/chenmaiAuctionActions';

const auctionManuals = (floor: Realm): AuctionItemDef[] =>
  worldManuals
    .filter((manual) =>
      manual.realm !== 'any' && realms.indexOf(manual.realm) <= realms.indexOf(floor),
    )
    .map((item) => ({
      item,
      chance: 0.1,
      condition: `${learnedManualFlag(item.name)} == 0`,
      countOverride: 1,
    }));

export const auctionItemPool: Record<Realm, AuctionItemDef[]> = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [
    ...auctionManuals('qiCondensation'),
    ...[...purgingNeedleCaseRecipes]
      .filter((recipe) => recipe.realm === 'qiCondensation')
      .map((item) => ({ item, chance: 0.75, condition: '1' })),
    { item: puppetRelaySpindle, chance: 0.5, condition: '1' },
    { item: siegebreakerHammer, chance: 0.5, condition: '1' },
    {
      item: dragonFistWrapIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: dragonFistWrapIII,
      chance: 1,
      condition: '1',
    },

    {
      item: barbedCuirassIII,
      chance: 1,
      condition: '1',
    },
    {
      item: barbedCuirassIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: petalGownIII,
      chance: 1,
      condition: '1',
    },
    {
      item: petalGownIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: stormlordRaimentIII,
      chance: 1,
      condition: '1',
    },
    {
      item: stormlordRaimentIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: nightshadeRobeIII,
      chance: 1,
      condition: '1',
    },
    {
      item: nightshadeRobeIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: armouryCoreIII,
      chance: 1,
      condition: '1',
    },
    {
      item: armouryCoreIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: allFruitIII,
      chance: 1,
      condition: '1',
    },
    {
      item: guidedFlow,
      chance: 1,
      condition: '1',
    },
    {
      item: collectingPetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapAssembly,
      chance: 1,
      condition: '1',
    },
    {
      item: condensingFog,
      chance: 1,
      condition: '1',
    },
    {
      item: corruptingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: celestialAbsorbtion,
      chance: 1,
      condition: '1',
    },
    {
      item: gamblersReagentIIIRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: empoweredCritReagentIIIRecipe,
      chance: 1,
      condition: `1`,
    },

    {
      item: blossomSurgeTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: blossomSurgeTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: dawnTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: dawnTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: greaterCloudTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: greaterCloudTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: lingeringShardTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: lingeringShardTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: purityTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: purityTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: reinforcementTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: reinforcementTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: surefootTalismanIII,
      chance: 1,
      condition: '1',
    },
    {
      item: surefootTalismanIIIRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: brutalFistRobeIII,
      chance: 1,
      condition: '1',
    },
    {
      item: brutalFistRobePlusIII,
      chance: 1,
      condition: '1',
    },
    {
      item: vitalPlateIII,
      chance: 1,
      condition: '1',
    },
    {
      item: vitalPlatePlusIII,
      chance: 1,
      condition: '1',
    },
    {
      item: trueflameOrchid,
      chance: 1,
      condition: '1',
    },

    {
      item: chenmaiBell,
      chance: 1,
      condition: '1',
    },
    {
      item: skyfallBowPlus,
      chance: 1,
      condition: '1',
    },

    {
      item: brilliantPalanquinRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: toxinCleansingPillRecipeIII,
      chance: 0.75,
      condition: '1',
    },
    {
      item: toxinExpellingPillRecipeIII,
      chance: 0.75,
      condition: '1',
    },

    {
      item: blastCauldronMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: blastCauldronIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: trueQiCauldronMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: goldenInsightCauldronMap.qiCondensation,
      chance: 1,
      condition: '1',
    },

    ...corruptKeys
      .filter((e) => e.realm === 'qiCondensation')
      .map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: mysticControlPillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIntensityPillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticDeadlyEyePillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIronskinPillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientRegenPillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientArmourShardIII,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientHealingPillMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: spiritCoreMap.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: dragoneyeGold,
      chance: 1,
      condition: '1',
    },
    {
      item: shimmeringCopperite,
      chance: 1,
      condition: '1',
    },
    {
      item: jiankangDistillation,
      chance: 1,
      condition: '1',
    },
    {
      item: congealedBloodDrop,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticalEcho,
      chance: 1,
      condition: '1',
    },

    {
      item: condensedQiElixirMap.qiCondensation,
      chance: 1,
      condition: '1',
    },

    ...elementBoostRooms
      .filter((e) => e.realm === 'qiCondensation')
      .map((e) => blueprintMap[e.name])
      .map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: blueprintMap[craftPerfectionRoomMap.qiCondensation.name],
      chance: 1,
      condition: '1',
    },

    {
      item: blueprintMap[grandCaifengDressingChamberMap.qiCondensation.name],
      chance: 1,
      condition: '1',
    },
    ...crystalsIV.map((e) => ({ item: e, chance: 1, condition: '1' })),
    {
      item: qiInfuserDevices.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: vitaGrowthTotemDevices.qiCondensation,
      chance: 1,
      condition: '1',
    },
    {
      item: yieldHarvesterIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: speedHarvesterIIIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: dualInfuserDeviceIIIRecipe,
      chance: 1,
      condition: '1',
    },
  ],
  coreFormation: [
    ...auctionManuals('coreFormation'),
    ...[...purgingNeedleCaseRecipes]
      .filter((recipe) => recipe.realm === 'coreFormation')
      .map((item) => ({ item, chance: 0.4, condition: '1' })),
    { item: lastLightPearl, chance: 0.5, condition: '1' },
    {
      item: { ...dragonFistWrapIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...barbedCuirassIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...petalGownIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...stormlordRaimentIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...nightshadeRobeIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...armouryCoreIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },

    {
      item: blossomSurgeTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...blossomSurgeTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: dawnTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...dawnTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: greaterCloudTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...greaterCloudTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: lingeringShardTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...lingeringShardTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: purityTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...purityTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: reinforcementTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...reinforcementTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: surefootTalismanIV,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...surefootTalismanPlusIV, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },

    {
      item: flowTalismanIV,
      chance: 1,
      condition: `1`,
    },
    {
      item: fragrantBlossomTalismanIV,
      chance: 1,
      condition: `1`,
    },
    {
      item: basicCloudTalismanIV,
      chance: 1,
      condition: `1`,
    },
    {
      item: metalShardTalismanIV,
      chance: 1,
      condition: `1`,
    },

    {
      item: allFruitIV,
      chance: 1,
      condition: '1',
    },
    {
      item: timelessStarfruit,
      chance: 0.5,
      condition: '1',
      countOverride: 1,
    },
    {
      item: guidedFlow,
      chance: 1,
      condition: '1',
    },
    {
      item: collectingPetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapAssembly,
      chance: 1,
      condition: '1',
    },
    {
      item: condensingFog,
      chance: 1,
      condition: '1',
    },
    {
      item: corruptingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: celestialAbsorbtion,
      chance: 1,
      condition: '1',
    },
    {
      item: asssertingFocus,
      chance: 1,
      condition: '1',
    },
    {
      item: transformativePetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapWelding,
      chance: 1,
      condition: '1',
    },
    {
      item: fierceGale,
      chance: 1,
      condition: '1',
    },
    {
      item: purifyingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: heavensAlign,
      chance: 1,
      condition: '1',
    },
    {
      item: riskyGambitReagentIVRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: focusedCritReagentIVRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: jiaPlatePlusIV,
      chance: 1,
      condition: '1',
    },

    {
      item: { ...chenmaiBellPlus, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },

    {
      item: blastCauldronMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: blastCauldronIVRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...trueQiCauldronMap.coreFormation, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...reclamationCauldronMap.coreFormation, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...goldenInsightCauldronMap.coreFormation, hiddenPotential: 4 },
      chance: 1,
      condition: '1',
    },
    {
      item: calmMindPillRecipe,
      chance: 0.75,
      condition: '1',
    },
    {
      item: toxinCleansingPillRecipeIV,
      chance: 0.75,
      condition: '1',
    },
    {
      item: toxinExpellingPillRecipeIV,
      chance: 0.75,
      condition: '1',
    },

    ...corruptKeys
      .filter((e) => e.realm === 'coreFormation')
      .map((e) => ({ item: e, chance: 1, condition: '1' })),
    {
      item: fiveColourKey,
      chance: 1,
      condition: '1',
    },

    {
      item: mysticControlPillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIntensityPillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticDeadlyEyePillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIronskinPillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientRegenPillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientHealingPillMap.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      condition: '1',
    },

    {
      item: soaringDisks,
      chance: 1,
      condition: '1',
    },
    {
      item: soaringDisksRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: cyclicSynthesisCauldronRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: arcaneLilly,
      chance: 1,
      condition: '1',
    },
    {
      item: pressureEssenceCrystal,
      chance: 1,
      condition: '1',
    },
    {
      item: gravitysilk,
      chance: 1,
      condition: '1',
    },
    {
      item: zongshiIngot,
      chance: 1,
      condition: '1',
    },
    {
      item: resonanceQuartz,
      chance: 1,
      condition: '1',
    },
    {
      item: moonmeldDistillation,
      chance: 1,
      condition: '1',
    },
    {
      item: starryOrchid,
      chance: 1,
      condition: '1',
    },
    {
      item: forgePillPrimer,
      chance: 1,
      condition: '1',
    },

    {
      item: mysticalEcho,
      chance: 1,
      condition: '1',
      countMultiplier: 3,
    },

    {
      item: condensedQiElixirMap.coreFormation,
      chance: 1,
      condition: '1',
    },

    ...elementBoostRooms
      .filter((e) => e.realm === 'coreFormation')
      .map((e) => blueprintMap[e.name])
      .map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: blueprintMap[craftPerfectionRoomMap.coreFormation.name],
      chance: 1,
      condition: '1',
    },

    {
      item: blueprintMap[grandCaifengDressingChamberMap.coreFormation.name],
      chance: 1,
      condition: '1',
    },

    {
      item: blueprintMap[compressionAltarRoom.name],
      chance: 1,
      condition: 'hardmode',
    },

    ...crystalsV.map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: qiInfuserDevices.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: vitaGrowthTotemDevices.coreFormation,
      chance: 1,
      condition: '1',
    },
    {
      item: yieldHarvesterIVRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: speedHarvesterIVRecipe,
      chance: 1,
      condition: '1',
    },
  ],
  pillarCreation: [
    ...auctionManuals('pillarCreation'),
    ...[...purgingNeedleCaseRecipes]
      .filter((recipe) => recipe.realm === 'pillarCreation')
      .map((item) => ({ item, chance: 0.2, condition: '1' })),

    /* The house sells its own marrow drop at the upper realms, and stops the moment the player's
         body-refinement allowance is spent, since a further drop could never be refined into anything. */
    {
      item: temperedMarrow,
      chance: 1,
      condition: marrowCapUnspent,
      costMultiplier: 5,
    },
    {
      item: bloodMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: bloodMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: blossomMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: blossomMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: cloudMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: cloudMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: celestialMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: celestialMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: guidedFlow,
      chance: 1,
      condition: '1',
    },
    {
      item: collectingPetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapAssembly,
      chance: 1,
      condition: '1',
    },
    {
      item: condensingFog,
      chance: 1,
      condition: '1',
    },
    {
      item: corruptingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: celestialAbsorbtion,
      chance: 1,
      condition: '1',
    },
    {
      item: asssertingFocus,
      chance: 1,
      condition: '1',
    },
    {
      item: transformativePetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapWelding,
      chance: 1,
      condition: '1',
    },
    {
      item: fierceGale,
      chance: 1,
      condition: '1',
    },
    {
      item: purifyingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: heavensAlign,
      chance: 1,
      condition: '1',
    },
    {
      item: enhancedOperations,
      chance: 0.5,
      condition: '1',
    },
    {
      item: toxinCleansingPillRecipeV,
      chance: 0.75,
      condition: '1',
    },
    {
      item: toxinExpellingPillRecipeV,
      chance: 0.75,
      condition: '1',
    },
    {
      item: gamblersReagentVRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: empoweredCritReagentVRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: fistMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: fistMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: weaponMastersRegalia,
      chance: 1,
      condition: '1',
    },
    {
      item: weaponMastersRegaliaRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: impenetrableSphereTalismanRecipe,
      chance: 1,
      condition: '1',
    },

    {
      item: { ...surefootTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...reinforcementTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...purityTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...lingeringShardTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...greaterCloudTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...blossomSurgeTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...dawnTalismanV, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },

    {
      item: flowTalismanV,
      chance: 1,
      condition: `1`,
    },
    {
      item: fragrantBlossomTalismanV,
      chance: 1,
      condition: `1`,
    },
    {
      item: basicCloudTalismanV,
      chance: 1,
      condition: `1`,
    },
    {
      item: metalShardTalismanV,
      chance: 1,
      condition: `1`,
    },

    {
      item: allFruitV,
      chance: 1,
      condition: '1',
    },
    {
      item: timelessStarfruit,
      chance: 0.5,
      condition: '1',
      countOverride: 1,
    },

    {
      item: blastCauldronMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: blastCauldronVRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...trueQiCauldronMap.pillarCreation, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...reclamationCauldronMap.pillarCreation, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...goldenInsightCauldronMap.pillarCreation, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },

    ...corruptKeys
      .filter((e) => e.realm === 'pillarCreation')
      .map((e) => ({ item: e, chance: 1, condition: '1' })),
    {
      item: fiveColourVKey,
      chance: 1,
      condition: '1',
    },

    {
      item: mysticControlPillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIntensityPillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticDeadlyEyePillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIronskinPillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientRegenPillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientHealingPillMap.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: spiritCoreMap.pillarCreation,
      chance: 1,
      condition: '1',
    },

    {
      item: aegisDistillation,
      chance: 1,
      condition: '1',
    },
    {
      item: furyDistillation,
      chance: 1,
      condition: '1',
    },
    {
      item: fleshweavingDistillation,
      chance: 1,
      condition: '1',
    },
    {
      item: witheringFiber,
      chance: 1,
      condition: '1',
    },
    {
      item: orichalcumIngot,
      chance: 1,
      condition: '1',
    },
    {
      item: crushingEssenceCrystal,
      chance: 1,
      condition: '1',
    },
    {
      item: whisperfrost,
      chance: 1,
      condition: '1',
    },
    {
      item: primordialVoidSeed,
      chance: 1,
      condition: '1',
    },

    {
      item: mysticalWisp,
      chance: 1,
      condition: '1',
      countMultiplier: 3,
    },

    {
      item: condensedQiElixirMap.pillarCreation,
      chance: 1,
      condition: '1',
    },

    ...elementBoostRooms
      .filter((e) => e.realm === 'pillarCreation')
      .map((e) => blueprintMap[e.name])
      .map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: blueprintMap[craftPerfectionRoomMap.pillarCreation.name],
      chance: 1,
      condition: '1',
    },

    {
      item: blueprintMap[grandCaifengDressingChamberMap.pillarCreation.name],
      chance: 1,
      condition: '1',
    },

    {
      item: pillarStabilizer,
      chance: 1,
      condition: '1',
    },

    {
      item: tSplitter,
      chance: 1,
      condition: '1',
    },

    {
      item: redirectLeft,
      chance: 1,
      condition: '1',
    },

    {
      item: redirectRight,
      chance: 1,
      condition: '1',
    },

    {
      item: spreadOut,
      chance: 1,
      condition: `1`,
    },

    {
      item: upgradeJadeV,
      chance: 1,
      condition: '1',
    },

    {
      item: projectionShard,
      chance: 1,
      condition: '1',
    },

    {
      item: qiInfuserDevices.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: vitaGrowthTotemDevices.pillarCreation,
      chance: 1,
      condition: '1',
    },
    {
      item: yieldHarvesterIVRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: speedHarvesterIVRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: torrentSchema,
      chance: 1,
      condition: '1',
    },
    {
      item: luXiansLadder,
      chance: 1,
      condition: '1',
    },
    {
      item: heavenDefiantSchema,
      chance: 1,
      condition: '1',
    },
  ],
  lifeFlourishing: [
    ...auctionManuals('lifeFlourishing'),
    ...[...purgingNeedleCaseRecipes]
      .filter((recipe) => recipe.realm === 'lifeFlourishing')
      .map((item) => ({ item, chance: 0.1, condition: '1' })),

    /* The house sells its own marrow drop at the upper realms, and stops the moment the player's
         body-refinement allowance is spent, since a further drop could never be refined into anything. */
    {
      item: temperedMarrow,
      chance: 1,
      condition: marrowCapUnspent,
      costMultiplier: 5,
    },
    { item: tempestbloomOrbRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: proteanBladeRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: gildedArsenalRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: fatescribeBrushRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: solunarSphereRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: bloodfistWrapsRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: eclipsebloomMantleRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    {
      item: bloodstormPlateRecipe,
      chance: 1,
      condition: '1',
      costMultiplier: 10,
    },
    { item: dancingArsenalRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: blossomruinRobeRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: pureLianjinBandolierRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: infusionVestRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: goldfangGauntletsRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    {
      item: bladewallTalismanRecipe,
      chance: 1,
      condition: '1',
      costMultiplier: 10,
    },
    { item: celestialArsenalRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: heliolunarEclipseheartRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: thunderlordsFocusRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: recursionTalismanRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    { item: bloodreignSealRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    {
      item: boundlessReinforcementCauldronRecipe,
      chance: 1,
      condition: '1',
      costMultiplier: 10,
    },
    { item: heavenwheelCauldronRecipe, chance: 1, condition: '1', costMultiplier: 10 },
    {
      item: coreZongshiIngot,
      chance: 1,
      condition: '1',
    },
    {
      item: voidEssenceCrystal,
      chance: 1,
      condition: '1',
    },
    {
      item: upgradeJadeVI,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticalFragment,
      chance: 1,
      condition: '1',
      countMultiplier: 3,
    },

    // Formation parts
    {
      item: guidedFlow,
      chance: 1,
      condition: '1',
    },
    {
      item: collectingPetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapAssembly,
      chance: 1,
      condition: '1',
    },
    {
      item: condensingFog,
      chance: 1,
      condition: '1',
    },
    {
      item: corruptingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: celestialAbsorbtion,
      chance: 1,
      condition: '1',
    },
    {
      item: asssertingFocus,
      chance: 1,
      condition: '1',
    },
    {
      item: transformativePetals,
      chance: 1,
      condition: '1',
    },
    {
      item: scrapWelding,
      chance: 1,
      condition: '1',
    },
    {
      item: fierceGale,
      chance: 1,
      condition: '1',
    },
    {
      item: purifyingPool,
      chance: 1,
      condition: '1',
    },
    {
      item: heavensAlign,
      chance: 1,
      condition: '1',
    },
    {
      item: enhancedOperations,
      chance: 0.5,
      condition: '1',
    },

    {
      item: allFruitVI,
      chance: 1,
      condition: '1',
    },
    {
      item: bodilyPerfectionFruit,
      chance: 0.5,
      condition: '1',
      countOverride: 1,
    },

    {
      item: skybornePearl,
      chance: 1,
      condition: '1',
    },
    {
      item: undyingHeartbloom,
      chance: 1,
      condition: '1',
    },
    {
      item: firmamentSeed,
      chance: 1,
      condition: '1',
    },

    {
      item: blastCauldronMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: { ...trueQiCauldronMap.lifeFlourishing, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...reclamationCauldronMap.lifeFlourishing, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },
    {
      item: { ...goldenInsightCauldronMap.lifeFlourishing, hiddenPotential: 5 },
      chance: 1,
      condition: '1',
    },

    ...corruptKeys
      .filter((e) => e.realm === 'lifeFlourishing')
      .map((e) => ({ item: e, chance: 1, condition: '1' })),
    {
      item: mandateKey,
      chance: 1,
      condition: '1',
    },
    {
      item: decreeKey,
      chance: 1,
      condition: '1',
    },

    {
      item: mysticControlPillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIntensityPillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticDeadlyEyePillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: mysticIronskinPillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientRegenPillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: ancientHealingPillMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: spiritCoreMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },

    {
      item: condensedQiElixirMap.lifeFlourishing,
      chance: 1,
      condition: '1',
    },

    ...elementBoostRooms
      .filter((e) => e.realm === 'lifeFlourishing')
      .map((e) => blueprintMap[e.name])
      .map((e) => ({ item: e, chance: 1, condition: '1' })),

    {
      item: blueprintMap[craftPerfectionRoomMap.lifeFlourishing.name],
      chance: 1,
      condition: '1',
    },

    {
      item: blueprintMap[grandCaifengDressingChamberMap.lifeFlourishing.name],
      chance: 1,
      condition: '1',
    },

    {
      item: qiInfuserDevices.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: vitaGrowthTotemDevices.lifeFlourishing,
      chance: 1,
      condition: '1',
    },
    {
      item: yieldHarvesterVIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: speedHarvesterVIRecipe,
      chance: 1,
      condition: '1',
    },
    {
      item: toxinCleansingPillRecipeVI,
      chance: 0.75,
      condition: '1',
    },
    {
      item: toxinExpellingPillRecipeVI,
      chance: 0.75,
      condition: '1',
    },
    {
      item: gamblersReagentVIRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: empoweredCritReagentVIRecipe,
      chance: 1,
      condition: `1`,
    },
    {
      item: blastCauldronVIRecipe,
      chance: 1,
      condition: '1',
    },

    // Overdraw (debt) crafting techniques
    { item: craftingTechniqueItemsMap[esotericFusion.name], chance: 1, condition: '1' },
    { item: craftingTechniqueItemsMap[esotericRefinement.name], chance: 1, condition: '1' },
    { item: craftingTechniqueItemsMap[esotericInfusion.name], chance: 1, condition: '1' },
    { item: craftingTechniqueItemsMap[esotericConvergence.name], chance: 1, condition: '1' },
    { item: craftingTechniqueItemsMap[distillation.name], chance: 1, condition: '1' },
  ],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};
