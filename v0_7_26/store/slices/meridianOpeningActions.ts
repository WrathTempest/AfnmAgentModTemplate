import { MERIDIAN_NEEDLE_COUNT, isMeridianOpeningButtonDisabled } from '../../util/meridianOpening';
import type { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '..';
import type { PhysicalStatistic } from '../../types';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getAwakenedPath } from '../../util/getMeridianEffects';
import {
  meridianCleansingNeedle,
  castellanMeridianCore,
} from '../../data/items/breakthrough/meridianOpening';
import {
  openMeridians,
  setMeridianAwakening,
  setMeridianNeedle,
  removeMeridianNeedle,
} from './breakthroughSlice';
import { addItem, removeItem } from './inventorySlice';

type MeridianAction = ThunkAction<boolean, RootState, unknown, Action<string>>;

export const placeMeridianNeedle =
  (index: number): MeridianAction =>
  (dispatch, getState) => {
    const { breakthrough, inventory, player } = getState();
    if (
      player.player.realm !== 'meridianOpening' ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= MERIDIAN_NEEDLE_COUNT ||
      breakthrough.meridianOpening?.[index]
    )
      return false;
    if (
      !inventory.items.some(
        (item) => item.name === meridianCleansingNeedle.name && (item.stacks ?? 1) > 0,
      )
    )
      return false;
    dispatch(removeItem({ name: meridianCleansingNeedle.name, stacks: 1 }));
    dispatch(setMeridianNeedle(index));
    return true;
  };

export const openMeridianChannels = (): MeridianAction => (dispatch, getState) => {
  const { breakthrough, inventory, player } = getState();
  if (
    player.player.realm !== 'meridianOpening' ||
    breakthrough.greaterMeridianOpening?.open ||
    isMeridianOpeningButtonDisabled(breakthrough.meridianOpening)
  )
    return false;
  if (
    !inventory.items.some(
      (item) => item.name === castellanMeridianCore.name && (item.stacks ?? 1) > 0,
    )
  )
    return false;
  dispatch(removeItem({ name: castellanMeridianCore.name, stacks: 1 }));
  dispatch(openMeridians());
  return true;
};

export const awakenMeridianStat =
  (stat: PhysicalStatistic, pathName: string): MeridianAction =>
  (dispatch, getState) => {
    const { breakthrough, player } = getState();
    if (
      player.player.realm !== 'meridianOpening' ||
      !breakthrough.greaterMeridianOpening?.open ||
      !breakthrough.bodyForging?.forging?.forgedStats[stat] ||
      !Object.hasOwn(forgedStats[stat].paths, pathName)
    )
      return false;
    if (getAwakenedPath(breakthrough, stat) === pathName) return true;
    dispatch(setMeridianAwakening({ stat, pathName }));
    return true;
  };

export const withdrawMeridianNeedle =
  (index: number): MeridianAction =>
  (dispatch, getState) => {
    const { breakthrough, player } = getState();
    if (
      player.player.realm !== 'meridianOpening' ||
      breakthrough.greaterMeridianOpening?.open ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= MERIDIAN_NEEDLE_COUNT ||
      breakthrough.meridianOpening?.[index] !== meridianCleansingNeedle.name
    )
      return false;
    dispatch(removeMeridianNeedle(index));
    dispatch(addItem({ name: meridianCleansingNeedle.name, stacks: 1 }));
    return true;
  };
