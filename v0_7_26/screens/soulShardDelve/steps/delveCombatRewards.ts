import type { EnemyEntity } from '../../../types/entity';

/** Repeat each monster drop roll for every merged copy of its combat vestige. */
export function repeatDelveEnemyDrops(
  drops: EnemyEntity['drops'],
  copyCount: number,
): EnemyEntity['drops'] {
  const rolls = Math.max(1, Math.floor(copyCount));
  return Array.from({ length: rolls }, () => drops).flat();
}
