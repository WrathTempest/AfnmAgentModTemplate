import type {
  AuctionAbility,
  AuctionMasteryPool,
  AuctionMasteryRarityMap,
} from '../../../types/auction';
import type { Realm } from '../../../types/realm';
import { bodyForgingMasteryPool } from './bodyForgingMasteryPool';
import { meridianOpeningMasteryPool } from './meridianOpeningMasteryPool';
import { qiCondensationMasteryPool } from './qiCondensationMasteryPool';
import { coreFormationMasteryPool } from './coreFormationMasteryPool';
import { pillarCreationMasteryPool } from './pillarCreationMasteryPool';
import { lifeFlourishingMasteryPool } from './lifeFlourishingMasteryPool';
import { worldShapingMasteryPool } from './worldShapingMasteryPool';
import { innerGenesisMasteryPool } from './innerGenesisMasteryPool';
import { soulAscensionMasteryPool } from './soulAscensionMasteryPool';

export const masteryPool: AuctionMasteryPool = {
  bodyForging: bodyForgingMasteryPool,
  meridianOpening: meridianOpeningMasteryPool,
  qiCondensation: qiCondensationMasteryPool,
  coreFormation: coreFormationMasteryPool,
  pillarCreation: pillarCreationMasteryPool,
  lifeFlourishing: lifeFlourishingMasteryPool,
  worldShaping: worldShapingMasteryPool,
  innerGenesis: innerGenesisMasteryPool,
  soulAscension: soulAscensionMasteryPool,
};

export function getFullMasteryPool(
  technique: AuctionAbility,
  realm: Realm,
): Record<string, AuctionMasteryRarityMap> {
  if (realm === 'mundane') return {};
  const pool = masteryPool[realm];
  const result: Record<string, AuctionMasteryRarityMap> = {};
  for (const effect of technique.effects) Object.assign(result, pool[effect.kind]);
  if (realm === 'coreFormation') Object.assign(result, technique.upgradeMasteries);
  return result;
}
