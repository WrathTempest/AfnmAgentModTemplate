import type { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '..';
import { physicalStatistics, type PhysicalStatistic } from '../../types/stat';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { meridianCleansingNeedle } from '../../data/items/breakthrough/meridianOpening';
import { MERIDIAN_NEEDLE_COUNT } from '../../util/meridianOpening';
import { getBreakthroughMigrationStage } from '../../util/breakthroughMigration';
import { hasAwakenedAllForgedStats } from '../../util/getMeridianEffects';
import { updateBreakthrough } from './breakthroughSlice';

type MigrationAction = ThunkAction<boolean, RootState, unknown, Action<string>>;

export const migrateForgedStat =
  (stat: PhysicalStatistic): MigrationAction =>
  (dispatch, getState) => {
    const { player, breakthrough } = getState();
    const current = breakthrough.bodyForging?.forging?.forgedStats;
    const count = physicalStatistics.filter((key) => current?.[key]).length;
    if (
      getBreakthroughMigrationStage(player.player.realm, breakthrough) !== 'bodyForging' ||
      count >= 3 ||
      current?.[stat]
    )
      return false;
    dispatch(
      updateBreakthrough({
        ...breakthrough,
        migration: 'bodyForging',
        bodyForging: {
          ...breakthrough.bodyForging,
          forging: {
            count: count + 1,
            forgedStats: {
              eyes: false,
              meridians: false,
              dantian: false,
              muscles: false,
              digestion: false,
              flesh: false,
              ...current,
              [stat]: true,
            },
          },
        },
      }),
    );
    return true;
  };

export const migrateMeridianAwakening =
  (stat: PhysicalStatistic, path: string): MigrationAction =>
  (dispatch, getState) => {
    const { player, breakthrough } = getState();
    if (
      getBreakthroughMigrationStage(player.player.realm, breakthrough) !== 'meridianOpening' ||
      !breakthrough.bodyForging?.forging?.forgedStats[stat] ||
      !Object.hasOwn(forgedStats[stat].paths, path)
    )
      return false;
    const opened = { ...breakthrough.greaterMeridianOpening?.opened, [stat]: path };
    dispatch(
      updateBreakthrough({
        ...breakthrough,
        migration: 'meridianOpening',
        meridianOpening: Array.from(
          { length: MERIDIAN_NEEDLE_COUNT },
          () => meridianCleansingNeedle.name,
        ),
        greaterMeridianOpening: {
          open: true,
          opened,
          count: physicalStatistics.filter(
            (key) =>
              breakthrough.bodyForging?.forging?.forgedStats[key] &&
              opened[key] &&
              Object.hasOwn(forgedStats[key].paths, opened[key]),
          ).length,
        },
      }),
    );
    return true;
  };

export const completeBreakthroughMigration = (): MigrationAction => (dispatch, getState) => {
  const { player, breakthrough } = getState();
  const stage = getBreakthroughMigrationStage(player.player.realm, breakthrough);
  if (
    !stage ||
    (stage === 'bodyForging'
      ? physicalStatistics.filter((stat) => breakthrough.bodyForging?.forging?.forgedStats[stat])
          .length !== 3
      : !hasAwakenedAllForgedStats(breakthrough))
  )
    return false;
  dispatch(updateBreakthrough({ ...breakthrough, migration: undefined }));
  return true;
};
