import auctionHall from '../../assets/ambience/AuctionHall.ogg';
import bellGorge from '../../assets/ambience/BellGorge.ogg';
import boilingLake from '../../assets/ambience/BoilingLake.ogg';
import boilingLakeSurface from '../../assets/ambience/BoilingLakeSurface.ogg';
import campfire from '../../assets/ambience/Campfire.ogg';
import caveMouth from '../../assets/ambience/CaveMouth.ogg';
import crowd from '../../assets/ambience/crowd.ogg';
import crypt from '../../assets/ambience/Crypt.ogg';
import cultivation from '../../assets/ambience/CultivationChamber.ogg';
import desertCrickets from '../../assets/ambience/DesertCrickets.ogg';
import dryBranches from '../../assets/ambience/DryBranches.ogg';
import dryScrub from '../../assets/ambience/DryScrub.ogg';
import field from '../../assets/ambience/Field.ogg';
import forest from '../../assets/ambience/Forest.ogg';
import forestRain from '../../assets/ambience/ForestRain.ogg';
import forge from '../../assets/ambience/Forge.ogg';
import glassShore from '../../assets/ambience/GlassShore.ogg';
import hearth from '../../assets/ambience/Hearth.ogg';
import herbField from '../../assets/ambience/HerbField.ogg';
import highPass from '../../assets/ambience/HighPass.ogg';
import jadeCanopy from '../../assets/ambience/JadeCanopy.ogg';
import jadeCreek from '../../assets/ambience/JadeCreek.ogg';
import lavaFlow from '../../assets/ambience/LavaFlow.ogg';
import market from '../../assets/ambience/Market.ogg';
import mineShaft from '../../assets/ambience/MineShaft.ogg';
import moorStorm from '../../assets/ambience/MoorStorm.ogg';
import mountainStorm from '../../assets/ambience/MountainStorm.ogg';
import mudVents from '../../assets/ambience/MudVents.ogg';
import pillarHum from '../../assets/ambience/PillarHum.ogg';
import rain from '../../assets/ambience/Rain.ogg';
import rainyRiver from '../../assets/ambience/RainyRiver.ogg';
import saltFlatWind from '../../assets/ambience/SaltFlatWind.ogg';
import sectCourtyard from '../../assets/ambience/SectCourtyard.ogg';
import sectHall from '../../assets/ambience/SectHall.ogg';
import singingWind from '../../assets/ambience/SingingWind.ogg';
import space from '../../assets/ambience/Space.ogg';
import spring from '../../assets/ambience/Spring.ogg';
import stoneVault from '../../assets/ambience/StoneVault.ogg';
import summitGusts from '../../assets/ambience/SummitGusts.ogg';
import tavern from '../../assets/ambience/Tavern.ogg';
import waterfall from '../../assets/ambience/Waterfall.ogg';
import wind from '../../assets/ambience/Wind.ogg';
import windsweptRuins from '../../assets/ambience/WindsweptRuins.ogg';
import woodlandPath from '../../assets/ambience/WoodlandPath.ogg';
import { AmbienceName } from '../../types/audio';

export const ambienceMap: Record<AmbienceName, string> = {
  HerbField: herbField,
  Market: market,
  Forge: forge,
  SectHall: sectHall,
  Wind: wind,
  Crypt: crypt,
  Forest: forest,
  Rain: rain,
  BoilingLake: boilingLake,
  Field: field,
  BoilingLakeSurface: boilingLakeSurface,
  Space: space,
  CultivationChamber: cultivation,
  Crowd: crowd,
  AuctionHall: auctionHall,
  BellGorge: bellGorge,
  Campfire: campfire,
  CaveMouth: caveMouth,
  DesertCrickets: desertCrickets,
  DryBranches: dryBranches,
  DryScrub: dryScrub,
  ForestRain: forestRain,
  GlassShore: glassShore,
  Hearth: hearth,
  HighPass: highPass,
  JadeCanopy: jadeCanopy,
  JadeCreek: jadeCreek,
  LavaFlow: lavaFlow,
  MineShaft: mineShaft,
  MoorStorm: moorStorm,
  MountainStorm: mountainStorm,
  MudVents: mudVents,
  PillarHum: pillarHum,
  RainyRiver: rainyRiver,
  SaltFlatWind: saltFlatWind,
  SectCourtyard: sectCourtyard,
  SingingWind: singingWind,
  Spring: spring,
  StoneVault: stoneVault,
  SummitGusts: summitGusts,
  Tavern: tavern,
  Waterfall: waterfall,
  WindsweptRuins: windsweptRuins,
  WoodlandPath: woodlandPath,
};
