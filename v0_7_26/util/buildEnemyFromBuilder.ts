import type { EnemyEntity } from '../types/entity';
import type { EnemyBuilderData, RandomPhaseEnemyBuilder } from '../types/enemyBuilder';

const pickAndRemove = <T>(pool: T[]): T => {
  if (pool.length === 0) {
    throw new Error('Cannot select a phase from an empty pool.');
  }
  const index = Math.floor(Math.random() * pool.length);
  return pool.splice(index, 1)[0];
};

const takeFromPool = (pool: EnemyEntity[], available: EnemyEntity[]): EnemyEntity => {
  const candidates = available.filter((enemy) => pool.some((option) => option.name === enemy.name));
  const choice = pickAndRemove(candidates);
  available.splice(available.indexOf(choice), 1);
  return choice;
};

const buildRandomPhaseEnemy = (builder: RandomPhaseEnemyBuilder): EnemyEntity => {
  const { options, phaseCount, requiredPools = [], finalPool, firstPool } = builder;
  if (
    !Number.isInteger(phaseCount) ||
    phaseCount < 1 ||
    phaseCount > options.length ||
    requiredPools.length > phaseCount - (finalPool ? 1 : 0) - (firstPool ? 1 : 0)
  ) {
    throw new Error('Invalid random phase enemy builder.');
  }

  const available = [...options];
  const first = firstPool ? takeFromPool(firstPool, available) : undefined;
  const finale = finalPool ? takeFromPool(finalPool, available) : undefined;

  const selected: EnemyEntity[] = [];
  if (first) {
    selected.push(first);
  }
  for (const pool of requiredPools) {
    selected.push(takeFromPool(pool, available));
  }

  while (selected.length < phaseCount - (finale === undefined ? 0 : 1)) {
    selected.push(pickAndRemove(available));
  }
  const firstShuffledIndex = first ? 1 : 0;
  for (let index = selected.length - 1; index > firstShuffledIndex; index--) {
    const swapIndex =
      firstShuffledIndex + Math.floor(Math.random() * (index - firstShuffledIndex + 1));
    [selected[index], selected[swapIndex]] = [selected[swapIndex], selected[index]];
  }
  if (finale !== undefined) selected.push(finale);

  const [root, ...phases] = selected;
  return { ...root, phases, drops: selected.flatMap((phase) => phase.drops) };
};

export const buildEnemyFromBuilder = (builder: EnemyBuilderData): EnemyEntity => {
  switch (builder.kind) {
    case 'randomPhases':
      return buildRandomPhaseEnemy(builder);
  }
};
