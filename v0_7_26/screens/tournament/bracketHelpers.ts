// Small pure helpers shared by the bracket modules.
import { t } from '../../util/translation';
import type { EnemyEntity } from '../../types/entity';
import type { FighterRef } from './bracketTypes';

/** Promise that resolves after `ms`, for sequencing the resolution cascade. */
export const wait = (ms: number): Promise<void> => new Promise((res) => setTimeout(res, ms));

/** The banner label for a round, derived from how many matches it holds. */
export const roundLabel = (matchCount: number): string => {
  switch (matchCount) {
    case 1:
      return t('Final');
    case 2:
      return t('Semifinal');
    case 4:
      return t('Quarterfinal');
    default:
      return t('Round of {n}', { n: String(matchCount * 2) });
  }
};

/** Reduce a tournament EnemyEntity to the poses + caption the bracket renders. */
export const enemyToFighterRef = (e: EnemyEntity): FighterRef => ({
  key: e.name,
  idle: e.image,
  hit: e.hitImage?.image ?? e.image,
  name: e.displayName ?? e.name,
});
