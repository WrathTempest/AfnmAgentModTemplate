import type { BattleArenaTerrain } from '../types/battle';
import type { GameLocation } from '../types/location';
import courtyard from '../assets/ui/battle/arenas/courtyard.png';
import woodland from '../assets/ui/battle/arenas/woodland.png';
import cavern from '../assets/ui/battle/arenas/cavern.png';
import grassland from '../assets/ui/battle/arenas/grassland.png';
import snowfield from '../assets/ui/battle/arenas/snowfield.png';
import shoreline from '../assets/ui/battle/arenas/shoreline.png';
import glassShore from '../assets/ui/battle/arenas/glassShore.png';
import desertRuins from '../assets/ui/battle/arenas/desertRuins.png';
import jadeForest from '../assets/ui/battle/arenas/jadeForest.png';
import boneCanopy from '../assets/ui/battle/arenas/boneCanopy.png';
import floatingRuins from '../assets/ui/battle/arenas/floatingRuins.png';
import mountainPass from '../assets/ui/battle/arenas/mountainPass.png';
import chasmLedge from '../assets/ui/battle/arenas/chasmLedge.png';
import shugouChasm from '../assets/ui/battle/arenas/shugouChasm.png';
import furnaceHall from '../assets/ui/battle/arenas/furnaceHall.png';
import mine from '../assets/ui/battle/arenas/mine.png';
import jadeMine from '../assets/ui/battle/arenas/jadeMine.png';
import tomb from '../assets/ui/battle/arenas/tomb.png';
import marsh from '../assets/ui/battle/arenas/marsh.png';
import bloodMire from '../assets/ui/battle/arenas/bloodMire.png';
import crystalPlane from '../assets/ui/battle/arenas/crystalPlane.png';
import silkHall from '../assets/ui/battle/arenas/silkHall.png';
import scorchedGround from '../assets/ui/battle/arenas/scorchedGround.png';
import courtyardNormal from '../assets/ui/battle/arenas/normals/courtyard.png?format=webp&lossless';
import woodlandNormal from '../assets/ui/battle/arenas/normals/woodland.png?format=webp&lossless';
import cavernNormal from '../assets/ui/battle/arenas/normals/cavern.png?format=webp&lossless';
import grasslandNormal from '../assets/ui/battle/arenas/normals/grassland.png?format=webp&lossless';
import snowfieldNormal from '../assets/ui/battle/arenas/normals/snowfield.png?format=webp&lossless';
import shorelineNormal from '../assets/ui/battle/arenas/normals/shoreline.png?format=webp&lossless';
import glassShoreNormal from '../assets/ui/battle/arenas/normals/glassShore.png?format=webp&lossless';
import desertRuinsNormal from '../assets/ui/battle/arenas/normals/desertRuins.png?format=webp&lossless';
import jadeForestNormal from '../assets/ui/battle/arenas/normals/jadeForest.png?format=webp&lossless';
import boneCanopyNormal from '../assets/ui/battle/arenas/normals/boneCanopy.png?format=webp&lossless';
import floatingRuinsNormal from '../assets/ui/battle/arenas/normals/floatingRuins.png?format=webp&lossless';
import mountainPassNormal from '../assets/ui/battle/arenas/normals/mountainPass.png?format=webp&lossless';
import chasmLedgeNormal from '../assets/ui/battle/arenas/normals/chasmLedge.png?format=webp&lossless';
import shugouChasmNormal from '../assets/ui/battle/arenas/normals/shugouChasm.png?format=webp&lossless';
import furnaceHallNormal from '../assets/ui/battle/arenas/normals/furnaceHall.png?format=webp&lossless';
import mineNormal from '../assets/ui/battle/arenas/normals/mine.png?format=webp&lossless';
import jadeMineNormal from '../assets/ui/battle/arenas/normals/jadeMine.png?format=webp&lossless';
import tombNormal from '../assets/ui/battle/arenas/normals/tomb.png?format=webp&lossless';
import marshNormal from '../assets/ui/battle/arenas/normals/marsh.png?format=webp&lossless';
import bloodMireNormal from '../assets/ui/battle/arenas/normals/bloodMire.png?format=webp&lossless';
import crystalPlaneNormal from '../assets/ui/battle/arenas/normals/crystalPlane.png?format=webp&lossless';
import silkHallNormal from '../assets/ui/battle/arenas/normals/silkHall.png?format=webp&lossless';
import scorchedGroundNormal from '../assets/ui/battle/arenas/normals/scorchedGround.png?format=webp&lossless';
import villageLane from '../assets/ui/battle/arenas/villageLane.png';
import villageLaneNormal from '../assets/ui/battle/arenas/normals/villageLane.png?format=webp&lossless';
import timberHall from '../assets/ui/battle/arenas/timberHall.png';
import timberHallNormal from '../assets/ui/battle/arenas/normals/timberHall.png?format=webp&lossless';
import silkWorkshop from '../assets/ui/battle/arenas/silkWorkshop.png';
import silkWorkshopNormal from '../assets/ui/battle/arenas/normals/silkWorkshop.png?format=webp&lossless';
import mountainTerrace from '../assets/ui/battle/arenas/mountainTerrace.png';
import mountainTerraceNormal from '../assets/ui/battle/arenas/normals/mountainTerrace.png?format=webp&lossless';
import archiveFloor from '../assets/ui/battle/arenas/archiveFloor.png';
import archiveFloorNormal from '../assets/ui/battle/arenas/normals/archiveFloor.png?format=webp&lossless';
import fallenStarRubble from '../assets/ui/battle/arenas/fallenStarRubble.png';
import fallenStarRubbleNormal from '../assets/ui/battle/arenas/normals/fallenStarRubble.png?format=webp&lossless';
import starstone from '../assets/ui/battle/arenas/starstone.png';
import starstoneNormal from '../assets/ui/battle/arenas/normals/starstone.png?format=webp&lossless';
import goldenTerrace from '../assets/ui/battle/arenas/goldenTerrace.png';
import goldenTerraceNormal from '../assets/ui/battle/arenas/normals/goldenTerrace.png?format=webp&lossless';
import cityBrick from '../assets/ui/battle/arenas/cityBrick.png';
import cityBrickNormal from '../assets/ui/battle/arenas/normals/cityBrick.png?format=webp&lossless';
import receptionHall from '../assets/ui/battle/arenas/receptionHall.png';
import receptionHallNormal from '../assets/ui/battle/arenas/normals/receptionHall.png?format=webp&lossless';
import trainingSand from '../assets/ui/battle/arenas/trainingSand.png';
import trainingSandNormal from '../assets/ui/battle/arenas/normals/trainingSand.png?format=webp&lossless';
import roadsideDust from '../assets/ui/battle/arenas/roadsideDust.png';
import roadsideDustNormal from '../assets/ui/battle/arenas/normals/roadsideDust.png?format=webp&lossless';
import outpostYard from '../assets/ui/battle/arenas/outpostYard.png';
import outpostYardNormal from '../assets/ui/battle/arenas/normals/outpostYard.png?format=webp&lossless';
import serviceAlley from '../assets/ui/battle/arenas/serviceAlley.png';
import serviceAlleyNormal from '../assets/ui/battle/arenas/normals/serviceAlley.png?format=webp&lossless';
import herbBeds from '../assets/ui/battle/arenas/herbBeds.png';
import herbBedsNormal from '../assets/ui/battle/arenas/normals/herbBeds.png?format=webp&lossless';
import dryScrub from '../assets/ui/battle/arenas/dryScrub.png';
import dryScrubNormal from '../assets/ui/battle/arenas/normals/dryScrub.png?format=webp&lossless';
import rootClearing from '../assets/ui/battle/arenas/rootClearing.png';
import rootClearingNormal from '../assets/ui/battle/arenas/normals/rootClearing.png?format=webp&lossless';
import petalGrove from '../assets/ui/battle/arenas/petalGrove.png';
import petalGroveNormal from '../assets/ui/battle/arenas/normals/petalGrove.png?format=webp&lossless';
import orchardSoil from '../assets/ui/battle/arenas/orchardSoil.png';
import orchardSoilNormal from '../assets/ui/battle/arenas/normals/orchardSoil.png?format=webp&lossless';
import nestLedge from '../assets/ui/battle/arenas/nestLedge.png';
import nestLedgeNormal from '../assets/ui/battle/arenas/normals/nestLedge.png?format=webp&lossless';
import highlandSlate from '../assets/ui/battle/arenas/highlandSlate.png';
import highlandSlateNormal from '../assets/ui/battle/arenas/normals/highlandSlate.png?format=webp&lossless';
import shadowRavine from '../assets/ui/battle/arenas/shadowRavine.png';
import shadowRavineNormal from '../assets/ui/battle/arenas/normals/shadowRavine.png?format=webp&lossless';
import redPass from '../assets/ui/battle/arenas/redPass.png';
import redPassNormal from '../assets/ui/battle/arenas/normals/redPass.png?format=webp&lossless';
import ashPass from '../assets/ui/battle/arenas/ashPass.png';
import ashPassNormal from '../assets/ui/battle/arenas/normals/ashPass.png?format=webp&lossless';
import heatedRidge from '../assets/ui/battle/arenas/heatedRidge.png';
import heatedRidgeNormal from '../assets/ui/battle/arenas/normals/heatedRidge.png?format=webp&lossless';
import basaltRidge from '../assets/ui/battle/arenas/basaltRidge.png';
import basaltRidgeNormal from '../assets/ui/battle/arenas/normals/basaltRidge.png?format=webp&lossless';
import summitScree from '../assets/ui/battle/arenas/summitScree.png';
import summitScreeNormal from '../assets/ui/battle/arenas/normals/summitScree.png?format=webp&lossless';
import sulfurFlat from '../assets/ui/battle/arenas/sulfurFlat.png';
import sulfurFlatNormal from '../assets/ui/battle/arenas/normals/sulfurFlat.png?format=webp&lossless';
import wasteDunes from '../assets/ui/battle/arenas/wasteDunes.png';
import wasteDunesNormal from '../assets/ui/battle/arenas/normals/wasteDunes.png?format=webp&lossless';
import excavationCamp from '../assets/ui/battle/arenas/excavationCamp.png';
import excavationCampNormal from '../assets/ui/battle/arenas/normals/excavationCamp.png?format=webp&lossless';
import ruinedMasonry from '../assets/ui/battle/arenas/ruinedMasonry.png';
import ruinedMasonryNormal from '../assets/ui/battle/arenas/normals/ruinedMasonry.png?format=webp&lossless';
import oasisClay from '../assets/ui/battle/arenas/oasisClay.png';
import oasisClayNormal from '../assets/ui/battle/arenas/normals/oasisClay.png?format=webp&lossless';
import jadeLeafFloor from '../assets/ui/battle/arenas/jadeLeafFloor.png';
import jadeLeafFloorNormal from '../assets/ui/battle/arenas/normals/jadeLeafFloor.png?format=webp&lossless';
import jadeRuinFloor from '../assets/ui/battle/arenas/jadeRuinFloor.png';
import jadeRuinFloorNormal from '../assets/ui/battle/arenas/normals/jadeRuinFloor.png?format=webp&lossless';
import jadeResonance from '../assets/ui/battle/arenas/jadeResonance.png';
import jadeResonanceNormal from '../assets/ui/battle/arenas/normals/jadeResonance.png?format=webp&lossless';
import barrowEarth from '../assets/ui/battle/arenas/barrowEarth.png';
import barrowEarthNormal from '../assets/ui/battle/arenas/normals/barrowEarth.png?format=webp&lossless';
import sealedVault from '../assets/ui/battle/arenas/sealedVault.png';
import sealedVaultNormal from '../assets/ui/battle/arenas/normals/sealedVault.png?format=webp&lossless';
import cryptTiles from '../assets/ui/battle/arenas/cryptTiles.png';
import cryptTilesNormal from '../assets/ui/battle/arenas/normals/cryptTiles.png?format=webp&lossless';
import caveDust from '../assets/ui/battle/arenas/caveDust.png';
import caveDustNormal from '../assets/ui/battle/arenas/normals/caveDust.png?format=webp&lossless';
import templeSlate from '../assets/ui/battle/arenas/templeSlate.png';
import templeSlateNormal from '../assets/ui/battle/arenas/normals/templeSlate.png?format=webp&lossless';
import trialFloor from '../assets/ui/battle/arenas/trialFloor.png';
import trialFloorNormal from '../assets/ui/battle/arenas/normals/trialFloor.png?format=webp&lossless';
import forgeBrick from '../assets/ui/battle/arenas/forgeBrick.png';
import forgeBrickNormal from '../assets/ui/battle/arenas/normals/forgeBrick.png?format=webp&lossless';
import alchemyTiles from '../assets/ui/battle/arenas/alchemyTiles.png';
import alchemyTilesNormal from '../assets/ui/battle/arenas/normals/alchemyTiles.png?format=webp&lossless';
import bronzeWorkshop from '../assets/ui/battle/arenas/bronzeWorkshop.png';
import bronzeWorkshopNormal from '../assets/ui/battle/arenas/normals/bronzeWorkshop.png?format=webp&lossless';
import driftingStone from '../assets/ui/battle/arenas/driftingStone.png';
import driftingStoneNormal from '../assets/ui/battle/arenas/normals/driftingStone.png?format=webp&lossless';
import mechanismFloor from '../assets/ui/battle/arenas/mechanismFloor.png';
import mechanismFloorNormal from '../assets/ui/battle/arenas/normals/mechanismFloor.png?format=webp&lossless';
import spatialGlass from '../assets/ui/battle/arenas/spatialGlass.png';
import spatialGlassNormal from '../assets/ui/battle/arenas/normals/spatialGlass.png?format=webp&lossless';
import qitherBed from '../assets/ui/battle/arenas/qitherBed.png';
import qitherBedNormal from '../assets/ui/battle/arenas/normals/qitherBed.png?format=webp&lossless';
import sinkholeRock from '../assets/ui/battle/arenas/sinkholeRock.png';
import sinkholeRockNormal from '../assets/ui/battle/arenas/normals/sinkholeRock.png?format=webp&lossless';
import springStone from '../assets/ui/battle/arenas/springStone.png';
import springStoneNormal from '../assets/ui/battle/arenas/normals/springStone.png?format=webp&lossless';
import shadowClay from '../assets/ui/battle/arenas/shadowClay.png';
import shadowClayNormal from '../assets/ui/battle/arenas/normals/shadowClay.png?format=webp&lossless';
import cinderField from '../assets/ui/battle/arenas/cinderField.png';
import cinderFieldNormal from '../assets/ui/battle/arenas/normals/cinderField.png?format=webp&lossless';
import lavaRock from '../assets/ui/battle/arenas/lavaRock.png';
import lavaRockNormal from '../assets/ui/battle/arenas/normals/lavaRock.png?format=webp&lossless';
import observatoryFloor from '../assets/ui/battle/arenas/observatoryFloor.png';
import observatoryFloorNormal from '../assets/ui/battle/arenas/normals/observatoryFloor.png?format=webp&lossless';
import jadeCourtyard from '../assets/ui/battle/arenas/jadeCourtyard.png';
import jadeCourtyardNormal from '../assets/ui/battle/arenas/normals/jadeCourtyard.png?format=webp&lossless';
import inscribedForge from '../assets/ui/battle/arenas/inscribedForge.png';
import inscribedForgeNormal from '../assets/ui/battle/arenas/normals/inscribedForge.png?format=webp&lossless';
import crackedPlain from '../assets/ui/battle/arenas/crackedPlain.png';
import crackedPlainNormal from '../assets/ui/battle/arenas/normals/crackedPlain.png?format=webp&lossless';
import redSand from '../assets/ui/battle/arenas/redSand.png';
import redSandNormal from '../assets/ui/battle/arenas/normals/redSand.png?format=webp&lossless';
import saltFlat from '../assets/ui/battle/arenas/saltFlat.png';
import saltFlatNormal from '../assets/ui/battle/arenas/normals/saltFlat.png?format=webp&lossless';
import desertShale from '../assets/ui/battle/arenas/desertShale.png';
import desertShaleNormal from '../assets/ui/battle/arenas/normals/desertShale.png?format=webp&lossless';
import buriedRoad from '../assets/ui/battle/arenas/buriedRoad.png';
import buriedRoadNormal from '../assets/ui/battle/arenas/normals/buriedRoad.png?format=webp&lossless';
import ochreGravel from '../assets/ui/battle/arenas/ochreGravel.png';
import ochreGravelNormal from '../assets/ui/battle/arenas/normals/ochreGravel.png?format=webp&lossless';
import blackSand from '../assets/ui/battle/arenas/blackSand.png';
import blackSandNormal from '../assets/ui/battle/arenas/normals/blackSand.png?format=webp&lossless';
import windwornLimestone from '../assets/ui/battle/arenas/windwornLimestone.png';
import windwornLimestoneNormal from '../assets/ui/battle/arenas/normals/windwornLimestone.png?format=webp&lossless';

export const battleArenas: Record<
  BattleArenaTerrain,
  { name: string; image: string; normalMap: string }
> = {
  courtyard: { name: 'Stone courtyard', image: courtyard, normalMap: courtyardNormal },
  woodland: { name: 'Forest clearing', image: woodland, normalMap: woodlandNormal },
  cavern: { name: 'Volcanic cavern', image: cavern, normalMap: cavernNormal },
  grassland: { name: 'Grassland', image: grassland, normalMap: grasslandNormal },
  snowfield: { name: 'Snowfield', image: snowfield, normalMap: snowfieldNormal },
  shoreline: { name: 'Shoreline', image: shoreline, normalMap: shorelineNormal },
  glassShore: { name: 'Boiling glass shore', image: glassShore, normalMap: glassShoreNormal },
  desertRuins: { name: 'Desert ruins', image: desertRuins, normalMap: desertRuinsNormal },
  jadeForest: { name: 'Jade forest', image: jadeForest, normalMap: jadeForestNormal },
  boneCanopy: { name: 'Jade bone canopy', image: boneCanopy, normalMap: boneCanopyNormal },
  floatingRuins: {
    name: 'Floating island ruins',
    image: floatingRuins,
    normalMap: floatingRuinsNormal,
  },
  mountainPass: { name: 'Rocky mountain pass', image: mountainPass, normalMap: mountainPassNormal },
  chasmLedge: { name: 'Jade chasm ledge', image: chasmLedge, normalMap: chasmLedgeNormal },
  shugouChasm: { name: 'Shugou Chasm', image: shugouChasm, normalMap: shugouChasmNormal },
  furnaceHall: { name: 'Ancient furnace hall', image: furnaceHall, normalMap: furnaceHallNormal },
  mine: { name: 'Spirit ore mine', image: mine, normalMap: mineNormal },
  jadeMine: { name: 'Jade bloom mine', image: jadeMine, normalMap: jadeMineNormal },
  tomb: { name: 'Tomb chamber', image: tomb, normalMap: tombNormal },
  marsh: { name: 'Waterlogged moor', image: marsh, normalMap: marshNormal },
  bloodMire: { name: 'Shadow domain', image: bloodMire, normalMap: bloodMireNormal },
  crystalPlane: { name: 'Crystal domain', image: crystalPlane, normalMap: crystalPlaneNormal },
  silkHall: { name: 'Woven domain', image: silkHall, normalMap: silkHallNormal },
  scorchedGround: {
    name: 'Scorched ground',
    image: scorchedGround,
    normalMap: scorchedGroundNormal,
  },
  villageLane: { name: 'Village lane', image: villageLane, normalMap: villageLaneNormal },
  timberHall: { name: 'Timber hall', image: timberHall, normalMap: timberHallNormal },
  silkWorkshop: { name: 'Silk workshop', image: silkWorkshop, normalMap: silkWorkshopNormal },
  mountainTerrace: {
    name: 'Mountain terrace',
    image: mountainTerrace,
    normalMap: mountainTerraceNormal,
  },
  archiveFloor: { name: 'Archive floor', image: archiveFloor, normalMap: archiveFloorNormal },
  fallenStarRubble: {
    name: 'Fallen star rubble',
    image: fallenStarRubble,
    normalMap: fallenStarRubbleNormal,
  },
  starstone: { name: 'Starstone slope', image: starstone, normalMap: starstoneNormal },
  goldenTerrace: { name: 'Golden terrace', image: goldenTerrace, normalMap: goldenTerraceNormal },
  cityBrick: { name: 'City brick street', image: cityBrick, normalMap: cityBrickNormal },
  receptionHall: { name: 'Reception hall', image: receptionHall, normalMap: receptionHallNormal },
  trainingSand: { name: 'Training sand', image: trainingSand, normalMap: trainingSandNormal },
  roadsideDust: { name: 'Roadside dust', image: roadsideDust, normalMap: roadsideDustNormal },
  outpostYard: { name: 'Outpost yard', image: outpostYard, normalMap: outpostYardNormal },
  serviceAlley: { name: 'Service alley', image: serviceAlley, normalMap: serviceAlleyNormal },
  herbBeds: { name: 'Herb garden beds', image: herbBeds, normalMap: herbBedsNormal },
  dryScrub: { name: 'Dry scrubland', image: dryScrub, normalMap: dryScrubNormal },
  rootClearing: { name: 'Root clearing', image: rootClearing, normalMap: rootClearingNormal },
  petalGrove: { name: 'Petal grove', image: petalGrove, normalMap: petalGroveNormal },
  orchardSoil: { name: 'Sheltered garden soil', image: orchardSoil, normalMap: orchardSoilNormal },
  nestLedge: { name: 'Roost ledge', image: nestLedge, normalMap: nestLedgeNormal },
  highlandSlate: { name: 'Highland slate', image: highlandSlate, normalMap: highlandSlateNormal },
  shadowRavine: { name: 'Shadow ravine', image: shadowRavine, normalMap: shadowRavineNormal },
  redPass: { name: 'Red mountain pass', image: redPass, normalMap: redPassNormal },
  ashPass: { name: 'Ash mountain pass', image: ashPass, normalMap: ashPassNormal },
  heatedRidge: { name: 'Heated ridge', image: heatedRidge, normalMap: heatedRidgeNormal },
  basaltRidge: { name: 'Basalt ridge', image: basaltRidge, normalMap: basaltRidgeNormal },
  summitScree: { name: 'Summit scree', image: summitScree, normalMap: summitScreeNormal },
  sulfurFlat: { name: 'Sulfur flat', image: sulfurFlat, normalMap: sulfurFlatNormal },
  wasteDunes: { name: 'Waste dunes', image: wasteDunes, normalMap: wasteDunesNormal },
  excavationCamp: {
    name: 'Excavation camp',
    image: excavationCamp,
    normalMap: excavationCampNormal,
  },
  ruinedMasonry: {
    name: 'Collapsed masonry',
    image: ruinedMasonry,
    normalMap: ruinedMasonryNormal,
  },
  oasisClay: { name: 'Oasis clay', image: oasisClay, normalMap: oasisClayNormal },
  jadeLeafFloor: { name: 'Jade leaf floor', image: jadeLeafFloor, normalMap: jadeLeafFloorNormal },
  jadeRuinFloor: { name: 'Jade ruin floor', image: jadeRuinFloor, normalMap: jadeRuinFloorNormal },
  jadeResonance: {
    name: 'Resonant jade stone',
    image: jadeResonance,
    normalMap: jadeResonanceNormal,
  },
  barrowEarth: { name: 'Barrow earth', image: barrowEarth, normalMap: barrowEarthNormal },
  sealedVault: { name: 'Sealed vault', image: sealedVault, normalMap: sealedVaultNormal },
  cryptTiles: { name: 'Crypt tiles', image: cryptTiles, normalMap: cryptTilesNormal },
  caveDust: { name: 'Cave dust', image: caveDust, normalMap: caveDustNormal },
  templeSlate: { name: 'Temple slate', image: templeSlate, normalMap: templeSlateNormal },
  trialFloor: { name: 'Inheritance trial floor', image: trialFloor, normalMap: trialFloorNormal },
  forgeBrick: { name: 'Forge brick', image: forgeBrick, normalMap: forgeBrickNormal },
  alchemyTiles: { name: 'Alchemy tiles', image: alchemyTiles, normalMap: alchemyTilesNormal },
  bronzeWorkshop: {
    name: 'Bronze workshop',
    image: bronzeWorkshop,
    normalMap: bronzeWorkshopNormal,
  },
  driftingStone: { name: 'Drifting stone', image: driftingStone, normalMap: driftingStoneNormal },
  mechanismFloor: {
    name: 'Mechanism floor',
    image: mechanismFloor,
    normalMap: mechanismFloorNormal,
  },
  spatialGlass: { name: 'Spatial glass', image: spatialGlass, normalMap: spatialGlassNormal },
  qitherBed: { name: 'Qither bed', image: qitherBed, normalMap: qitherBedNormal },
  sinkholeRock: { name: 'Sinkhole rock', image: sinkholeRock, normalMap: sinkholeRockNormal },
  springStone: { name: 'Spring stone', image: springStone, normalMap: springStoneNormal },
  shadowClay: { name: 'Shadow clay', image: shadowClay, normalMap: shadowClayNormal },
  cinderField: { name: 'Cinder field', image: cinderField, normalMap: cinderFieldNormal },
  lavaRock: { name: 'Lava rock', image: lavaRock, normalMap: lavaRockNormal },
  observatoryFloor: {
    name: 'Observatory terrace',
    image: observatoryFloor,
    normalMap: observatoryFloorNormal,
  },
  jadeCourtyard: {
    name: 'Jade sect courtyard',
    image: jadeCourtyard,
    normalMap: jadeCourtyardNormal,
  },
  inscribedForge: {
    name: 'Inscribed forge floor',
    image: inscribedForge,
    normalMap: inscribedForgeNormal,
  },
  crackedPlain: { name: 'Cracked plain', image: crackedPlain, normalMap: crackedPlainNormal },
  redSand: { name: 'Red sand', image: redSand, normalMap: redSandNormal },
  saltFlat: { name: 'Salt flat', image: saltFlat, normalMap: saltFlatNormal },
  desertShale: { name: 'Desert shale', image: desertShale, normalMap: desertShaleNormal },
  buriedRoad: { name: 'Buried road', image: buriedRoad, normalMap: buriedRoadNormal },
  ochreGravel: { name: 'Ochre gravel', image: ochreGravel, normalMap: ochreGravelNormal },
  blackSand: { name: 'Black sand', image: blackSand, normalMap: blackSandNormal },
  windwornLimestone: {
    name: 'Windworn limestone',
    image: windwornLimestone,
    normalMap: windwornLimestoneNormal,
  },
};

export function isBattleArenaTerrain(value: string): value is BattleArenaTerrain {
  return Object.hasOwn(battleArenas, value);
}

export function locationBattleArena(
  location: Pick<GameLocation, 'ambience' | 'music' | 'battleArena'>,
): BattleArenaTerrain {
  if (location.battleArena) return location.battleArena;
  // Locations without authored arena art, including mods, use environmental fallbacks.
  if (location.music === 'YuMaiMine') return 'jadeMine';
  if (location.music === 'Mine') return 'mine';
  if (location.music === 'JadeForest') return 'jadeForest';
  if (location.ambience === 'BoilingLake') return 'scorchedGround';
  if (location.ambience === 'BoilingLakeSurface') return 'glassShore';
  if (location.ambience === 'Forge' || location.music === 'Crafting') return 'furnaceHall';
  if (location.music === 'Wastes') return 'desertRuins';
  if (location.music === 'YanshiYun' || location.ambience === 'Space') return 'floatingRuins';
  if (location.ambience === 'Crypt' || location.music === 'Crypt' || location.music === 'Tomb')
    return 'tomb';
  if (location.ambience === 'Forest' || location.music === 'Forest') return 'woodland';
  if (location.music === 'Lake') return 'shoreline';
  if (location.ambience === 'Field' || location.ambience === 'HerbField') return 'grassland';
  if (location.music === 'North' || location.music === 'Ascending' || location.music === 'Valley')
    return 'mountainPass';
  return 'courtyard';
}
