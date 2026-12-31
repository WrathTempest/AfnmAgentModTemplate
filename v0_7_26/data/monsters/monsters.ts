import { aeiMaMonsters } from './aeiMa/aeiMaMonsters';
import { bodyForgingMonsters } from './bodyForging/bodyForgingMonsters';
import { coreFormationMonsters } from './coreFormation/coreFormationMonsters';
import { encounterMonsters } from './encounterEnemies/encounterMonsters';
import { exaltedMonsters } from './exaltedEnemies/exaltedMonsters';
import { expeditionMonsters } from './expedition/expeditionMonsters';
import { fallenStarEnemies } from './fallenStar/fallenStarEnemies';
import { flameOfTheFallenMonsters } from './flameOfTheFallen/flameOfTheFallenMonsters';
import { lifeFlourishingMonsters } from './lifeFlourishing/lifeFlourishingMonsters';
import { meridianOpeningMonsters } from './meridianOpening/meridianOpeningMonsters';
import { mineMonsters } from './mine/mineMonsters';
import { mysticalRegionMonsters } from './mysticalRegion/mysticalRegion';
import { piLipMonsters } from './piLip/piLipMonsters';
import { pillarCreationMonsters } from './pillarCreation/pillarCreationMonsters';
import { progenitorEchoes, progenitorEchoesVI } from './progenitorEchoes/progenitorEchoes';
import { qiCondensationMonsters } from './qiCondensation/qiCondensationMonsters';
import { soulShardMonsters } from './soulshard/soulShardMonsters';
import { rogueTradeHubEnemies } from './rogueTradeHub/rogueTradeHubEnemies';
import { tournamentMonsters } from './tournament/tournament';
import { ziLiangMonsters } from './ziLiang/ziLiangMonsters';
import { yuMaiMonsters } from './yuMai/yuMaiPathingMonsters';
import { heavenFallMonsters } from './heavenfall/heavenFallMonsters';

export const monsters = [
  ...bodyForgingMonsters,
  ...meridianOpeningMonsters,
  ...qiCondensationMonsters,
  ...mineMonsters,
  ...piLipMonsters,
  ...ziLiangMonsters,
  ...mysticalRegionMonsters,
  ...expeditionMonsters,
  ...encounterMonsters,
  ...tournamentMonsters,
  ...aeiMaMonsters,
  ...flameOfTheFallenMonsters,
  ...coreFormationMonsters,
  ...exaltedMonsters,
  ...pillarCreationMonsters,
  ...fallenStarEnemies,
  ...rogueTradeHubEnemies,
  ...progenitorEchoes,
  ...lifeFlourishingMonsters,
  ...soulShardMonsters,
  ...yuMaiMonsters,
  ...progenitorEchoesVI,
  ...heavenFallMonsters,
];

console.log('Loaded monsters', Date.now());
