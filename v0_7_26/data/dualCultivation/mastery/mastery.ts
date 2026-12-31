import type {
  IntimateTechnique,
  IntimateMasteryPool,
  IntimateMasteryRarityMap,
} from '../../../types/dualCultivation';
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

export const masteryPool: IntimateMasteryPool = {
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
  technique: IntimateTechnique,
  realm: Realm,
): Record<string, IntimateMasteryRarityMap> {
  if (realm === 'mundane') return {};
  const pool = masteryPool[realm];
  const result: Record<string, IntimateMasteryRarityMap> = {};
  // A technique that grants satisfaction never incurs the setup turn's decay.
  if (technique.effects.some((effect) => effect.kind === 'satisfaction')) {
    Object.assign(result, pool.satisfaction);
  } else {
    for (const effect of technique.effects) Object.assign(result, pool[effect.kind]);
  }
  if (realm === 'coreFormation') Object.assign(result, technique.upgradeMasteries);
  return result;
}
