import { createAction } from '@reduxjs/toolkit';
import type { BattleResult, BattleRewards } from '../types/battle';
import type { BattleArtType } from '../types/battleArt';

export const battlePlayerArtEquipped = createAction<{
  slot: BattleArtType;
  name: string;
  prepared: boolean;
}>('battles/playerArtEquipped');

/** Inventory and battle history settle together in the same Redux transaction. */
export const battleSettled = createAction<{
  id: string;
  result: BattleResult;
  rewards: BattleRewards;
  clearKey: string;
  flags?: Record<string, number>;
}>('battles/settled');

/** A validated crystal exchange consumes payment and records knowledge in one action. */
export const battleArtLearned = createAction<{
  art: string;
  crystal: string;
  cost: number;
}>('battles/artLearned');
