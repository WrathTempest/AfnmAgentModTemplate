import type { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '..';
import type { PhysicalStatistic } from '../../types/stat';
import { forgingInfusions, forgingPrimers } from '../../util/bodyForging';
import { getFullItem } from '../../util/getFullItem';
import { forgeStat, updateBreakthrough } from './breakthroughSlice';
import { removeItem } from './inventorySlice';
import { updatePlayer } from './playerSlice';
import { getBreakthroughQi } from '../../util/getMaxQi';

/** Commit the previewed forging against live state, including after its reveal animation. */
export const forgeBodyStat =
  (
    stat: PhysicalStatistic,
    expectedCount: number,
  ): ThunkAction<boolean, RootState, unknown, Action<string>> =>
  (dispatch, getState) => {
    const { player, breakthrough, inventory } = getState();
    const requiredQi = getBreakthroughQi(player.player.realm, player.player.realmProgress) / 2;
    const forging = breakthrough.bodyForging?.forging;
    const count = forging?.count ?? 0;
    const primer = forgingPrimers[count];
    const infusion = forgingInfusions[stat];
    const ownedPrimer = inventory.items.find(
      (item) => item.name === primer?.name && (item.stacks ?? 0) > 0,
    );
    const ownedInfusion = inventory.items.find(
      (item) => item.name === infusion?.name && (item.stacks ?? 0) > 0,
    );
    if (
      player.player.realm !== 'bodyForging' ||
      player.player.qi < requiredQi ||
      count !== expectedCount ||
      !Number.isInteger(count) ||
      count < 0 ||
      count >= forgingPrimers.length ||
      forging?.forgedStats[stat] ||
      !primer ||
      !infusion ||
      !ownedPrimer ||
      !ownedInfusion
    )
      return false;

    if (!forging) {
      dispatch(
        updateBreakthrough({
          ...breakthrough,
          bodyForging: {
            ...breakthrough.bodyForging,
            forging: {
              count: 0,
              forgedStats: {
                eyes: false,
                meridians: false,
                dantian: false,
                muscles: false,
                digestion: false,
                flesh: false,
              },
            },
          },
        }),
      );
    }
    dispatch(removeItem({ ...getFullItem(ownedInfusion), stacks: 1 }));
    dispatch(removeItem({ ...getFullItem(ownedPrimer), stacks: 1 }));
    dispatch(updatePlayer({ ...player.player, qi: player.player.qi - requiredQi }));
    dispatch(forgeStat(stat));
    return true;
  };
