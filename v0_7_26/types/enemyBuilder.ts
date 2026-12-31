import type { EnemyEntity } from './entity';

/** Serializable rules for assembling one enemy from a pool of authored phases. */
export interface RandomPhaseEnemyBuilder {
  kind: 'randomPhases';
  /** Available phases, each with a distinct enemy name. */
  options: EnemyEntity[];
  phaseCount: number;
  /** Select one distinct phase from each pool. */
  requiredPools?: EnemyEntity[][];
  /** Select the final phase from this pool. */
  finalPool?: EnemyEntity[];
  /** Select the first phase from this pool */
  firstPool?: EnemyEntity[];
}

export type EnemyBuilderData = RandomPhaseEnemyBuilder;
