import type { BuildingType } from '../../types/location';

const trade = '#e6bd58';
const crafting = '#e59859';
const knowledge = '#b69ae8';
const combat = '#df7777';
const organisation = '#77b4e2';
const gathering = '#80c795';
const neutral = '#58d5ce';

export const buildingBorderColors: Record<BuildingType, string> = {
  market: trade,
  favourExchange: trade,
  enchantmentShop: trade,
  manual: trade,
  recipe: trade,
  crafting,
  reforge: crafting,
  jadeCutter: crafting,
  attunementExtractor: crafting,
  relicAppraiser: knowledge,
  bloomAltar: crafting,
  bloomCleansingAltar: crafting,
  tenThousandFlames: crafting,
  cultivation: knowledge,
  compendium: knowledge,
  library: knowledge,
  research: knowledge,
  altar: knowledge,
  trainingGround: combat,
  mysticalRegion: combat,
  expedition: combat,
  soulShardDelve: combat,
  challengeBoard: combat,
  mission: organisation,
  requestBoard: organisation,
  sectRegistry: organisation,
  guild: organisation,
  rumours: organisation,
  healer: gathering,
  herbField: gathering,
  mine: gathering,
  house: neutral,
  vault: neutral,
  custom: neutral,
  modBuilding: neutral,
};
