import type { MarketBuilding } from '../../../types/location';
import { taiKongExpeditionToken } from '../../items/tokens/taiKongExpeditionToken';
import { pcAbsorbersExpedition } from '../../items/pillarShards/pc/absorbers/expedition/pcAbsorbersExpedition';
import { portalEntrance } from '../../items/pillarShards/pc/channelling/heavenlySword/portalEntrance';
import { portalExit } from '../../items/pillarShards/pc/channelling/heavenlySword/portalExit';
import { tEnhance } from '../../items/pillarShards/pc/channelling/event/tEnhance';
import { ceremonialWickblade } from '../../items/artefacts/ceremonialWickBlade';
import { illumeCrucible, illumeCruciblePlus } from '../../items/cauldron/illumeCrucible';
import { lanternFestivalRobe } from '../../items/clothing/lanternFestivalRobe';
import { burningEmberLotus } from '../../items/mount/burningEmberLotus';
import { lostEraTotemDevices } from '../../items/device/lostEraTotem';
import { flaringEnergiesFormationMap } from '../../items/formation/qiDensity/flaringEnergiesFormation';
import { shiningPill } from '../../items/pills/consumablePills/shiningPill';
import { ashenBranding } from '../../manuals/miscManuals/ashenBranding';
import { wanderersPath } from '../../manuals/miscManuals/wanderersPath';
import { taiKongCraftingActions } from '../../crafting/taiKongActions';
import { craftingTechniqueItemsMap } from '../../items/technique/craftingTechniques';
import { techniqueItems } from '../../items/technique/techniques';
import { coalesce } from '../../techniques/none/ancientTaiKong/coalesce';
import { conflagration } from '../../techniques/none/ancientTaiKong/conflagration';
import { designateSource } from '../../techniques/none/ancientTaiKong/designateSource';
import { flameInfusion } from '../../techniques/none/ancientTaiKong/flameInfusion';
import { fragmentedBurst } from '../../techniques/none/ancientTaiKong/fragmentedBurst';
import { ignition } from '../../techniques/none/ancientTaiKong/ignition';
import { induceTheFlame } from '../../techniques/none/ancientTaiKong/induceTheFlame';
import { settleTheAsh } from '../../techniques/none/ancientTaiKong/settleTheAsh';
import { artefactPowerPill } from '../../items/pills/consumablePills/artefactPowerPill';
import { maxHPPill } from '../../items/pills/consumablePills/maxHPPill';
import { maxQiPoolPill } from '../../items/pills/consumablePills/maxQiPoolPill';
import { powerPill } from '../../items/pills/consumablePills/powerPill';
import { pillarTilePill } from '../../items/pills/consumablePills/pillarTilePill';
import { yangInfusedSeeds } from '../../items/misc/yangInfusedSeeds';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { combatCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/combatCapstoneGem';
import { craftingCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/craftingCapstoneGem';
import { dropletRegen } from '../../items/pillarShards/pc/absorbers/fallenStar/dropletRegen';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { resistanceShard } from '../../items/pillarShards/pc/absorbers/fallenStar/resistanceShard';
import { statBoostGem } from '../../items/pillarShards/pc/absorbers/fallenStar/statBoostGem';
import { attackGem } from '../../items/pillarShards/pc/absorbers/jadeMine/attackGem';
import { craftingGem } from '../../items/pillarShards/pc/absorbers/jadeMine/craftingGem';
import { defenseGem } from '../../items/pillarShards/pc/absorbers/jadeMine/defenseGem';
import { pillGem } from '../../items/pillarShards/pc/absorbers/jadeMine/pillGem';
import { projectionShard } from '../../items/pillarShards/pc/absorbers/trader/projectionShard';
import { stablizerSplitter } from '../../items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { stableSpread } from '../../items/pillarShards/pc/channelling/heavenlySword/stableSpread';
import { taiKongReagentMap } from '../../items/pills/craftingReagents/taiKongReagent';
import { explosivePill } from '../../items/pills/craftingPills/explosivePill';
import { ragingPill } from '../../items/pills/craftingPills/ragingPill';
import { emberFlamePill } from '../../items/pills/combatPills/emberflamePill';

const combatTechniqueNames = new Set([
  coalesce.name,
  conflagration.name,
  designateSource.name,
  flameInfusion.name,
  fragmentedBurst.name,
  ignition.name,
  induceTheFlame.name,
  settleTheAsh.name,
]);
const teachings = [
  ashenBranding,
  wanderersPath,
  ...taiKongCraftingActions.map((action) => craftingTechniqueItemsMap[action.name]),
  ...techniqueItems.filter((item) => combatTechniqueNames.has(item.name)),
];

const upgrades = [shiningPill, artefactPowerPill, maxHPPill, maxQiPoolPill, powerPill];
const consumables = [
  { item: emberFlamePill, stacks: 5, tokenCost: 10 },
  { item: explosivePill, stacks: 5, tokenCost: 10 },
  { item: ragingPill, stacks: 5, tokenCost: 10 },
  { item: taiKongReagentMap.pillarCreation, stacks: 5, tokenCost: 15 },
];
const shards = [...pcAbsorbersExpedition, portalEntrance, portalExit, tEnhance];
// These also drop from the Qither Beacon. Some can be crafted or obtained outside
// Tai Kong, so they are purchase options without becoming a token buyback route.
const inheritanceShards = [
  lifeFoundation,
  combatCapstoneGem,
  craftingCapstoneGem,
  dropletRegen,
  grandGemShard,
  resistanceShard,
  statBoostGem,
  attackGem,
  craftingGem,
  defenseGem,
  pillGem,
  projectionShard,
  stablizerSplitter,
  stableSpread,
];
const equipment = [
  illumeCrucible,
  illumeCruciblePlus,
  ceremonialWickblade,
  lanternFestivalRobe,
  burningEmberLotus,
  lostEraTotemDevices.pillarCreation,
  flaringEnergiesFormationMap.pillarCreation,
];

const emptyRealmPool = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [],
  coreFormation: [],
  pillarCreation: [],
  lifeFlourishing: [],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};

export const taiKongExchangeShop: MarketBuilding = {
  kind: 'market',
  id: 'taiKongExchange',
  displayName: 'Tai Kong Exchange',
  itemPool: emptyRealmPool,
  costMultiplier: 1,
  refreshMonths: 1,
  rotation: { stockCount: 8 },
  tokenCurrency: {
    currencyItem: taiKongExpeditionToken,
    tokenStock: {
      ...emptyRealmPool,
      pillarCreation: [
        ...[...shards, ...inheritanceShards].map((item) => ({
          item: { ...item, stacks: 99 },
          tokenCost: 20,
        })),
        ...equipment.map((item) => ({ item: { ...item, stacks: 1 }, tokenCost: 40 })),
        ...teachings.map((item) => ({ item: { ...item, stacks: 1 }, tokenCost: 40 })),
        ...upgrades.map((item) => ({ item: { ...item, stacks: 1 }, tokenCost: 40 })),
        ...consumables.map(({ item, stacks, tokenCost }) => ({
          item: { ...item, stacks },
          tokenCost,
        })),
        { item: { ...pillarTilePill, stacks: 1 }, tokenCost: 60 },
        { item: { ...yangInfusedSeeds, stacks: 1 }, tokenCost: 50 },
      ],
    },
  },
  tokenSell: [
    {
      itemMap: Object.fromEntries(
        [...shards, ...equipment, ...teachings].map((item) => [item.name, item]),
      ),
      tokensPerItem: 5,
    },
  ],
};
