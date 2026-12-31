import { StoredStance } from '../types/entity';

export const getNextRotationPosition = (stances: StoredStance[]): number => {
  const usedPositions = new Set<number>();
  for (const stance of stances) {
    if (stance.stanceRule?.kind === 'rotation') {
      usedPositions.add(stance.stanceRule.position);
    }
  }
  let nextPosition = 0;
  while (usedPositions.has(nextPosition)) {
    nextPosition++;
  }
  return nextPosition;
};
