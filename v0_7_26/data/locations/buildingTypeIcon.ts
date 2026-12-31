import gemIcon from '../../assets/item/heavenfall/attunementGem.png';
import cultivationIcon from '../../assets/ui/location/services/cultivation.png';
import craftingIcon from '../../assets/ui/location/services/crafting.png';
import healerIcon from '../../assets/ui/location/services/healer.png';
import manualIcon from '../../assets/ui/location/services/manual.png';
import missionIcon from '../../assets/ui/location/services/mission.png';
import trainingGroundIcon from '../../assets/ui/location/services/trainingGround.png';
import marketIcon from '../../assets/ui/location/services/market.png';
import vaultIcon from '../../assets/ui/location/services/vault.png';
import houseIcon from '../../assets/ui/location/services/house.png';
import mineIcon from '../../assets/ui/location/services/mine.png';
import jadeCutterIcon from '../../assets/ui/location/services/jadeCutter.png';
import mysticalRegionIcon from '../../assets/ui/location/services/mysticalRegion.png';
import expeditionIcon from '../../assets/ui/location/services/expedition.png';
import reforgeIcon from '../../assets/ui/location/services/reforge.png';
import researchIcon from '../../assets/ui/location/services/research.png';
import rumoursIcon from '../../assets/ui/location/services/rumours.png';
import herbFieldIcon from '../../assets/ui/location/services/herbField.png';
import recipeIcon from '../../assets/ui/location/services/recipe.png';
import libraryIcon from '../../assets/ui/location/services/library.png';
import compendiumIcon from '../../assets/ui/location/services/compendium.png';
import requestBoardIcon from '../../assets/ui/location/services/requestBoard.png';
import challengeBoardIcon from '../../assets/ui/location/services/challengeBoard.png';
import sectRegistryIcon from '../../assets/ui/location/services/sectRegistry.png';
import favourExchangeIcon from '../../assets/ui/location/services/favourExchange.png';
import enchantmentShopIcon from '../../assets/ui/location/services/enchantmentShop.png';
import altarIcon from '../../assets/ui/location/services/altar.png';
import bloomAltarIcon from '../../assets/ui/location/services/bloomAltar.png';
import bloomCleansingAltarIcon from '../../assets/ui/location/services/bloomCleansingAltar.png';
import tenThousandFlamesIcon from '../../assets/ui/location/services/tenThousandFlames.png';
import guildIcon from '../../assets/ui/location/services/guild.png';
import customIcon from '../../assets/ui/location/services/custom.png';

import type { BuildingType } from '../../types/location';

// Individual service emblems shared by locations, the world map, and the map editor.
export const buildingTypeIcon: Record<BuildingType, string> = {
  cultivation: cultivationIcon,
  crafting: craftingIcon,
  healer: healerIcon,
  manual: manualIcon,
  mission: missionIcon,
  trainingGround: trainingGroundIcon,
  market: marketIcon,
  vault: vaultIcon,
  house: houseIcon,
  mine: mineIcon,
  jadeCutter: jadeCutterIcon,
  attunementExtractor: gemIcon,
  relicAppraiser: researchIcon,
  bloomAltar: bloomAltarIcon,
  bloomCleansingAltar: bloomCleansingAltarIcon,
  mysticalRegion: mysticalRegionIcon,
  expedition: expeditionIcon,
  reforge: reforgeIcon,
  research: researchIcon,
  rumours: rumoursIcon,
  herbField: herbFieldIcon,
  recipe: recipeIcon,
  library: libraryIcon,
  compendium: compendiumIcon,
  requestBoard: requestBoardIcon,
  challengeBoard: challengeBoardIcon,
  sectRegistry: sectRegistryIcon,
  favourExchange: favourExchangeIcon,
  enchantmentShop: enchantmentShopIcon,
  altar: altarIcon,
  tenThousandFlames: tenThousandFlamesIcon,
  guild: guildIcon,
  soulShardDelve: mysticalRegionIcon,
  custom: customIcon,
  modBuilding: customIcon,
};
