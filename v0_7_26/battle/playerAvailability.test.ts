import { expect, it } from 'vitest';
import { rootReducer } from '../store';
import { getPlayerBattleUnit } from './playerProgression';

it('keeps the player available for battle preparation while injured', () => {
  const state = rootReducer(undefined, { type: 'init' });
  const player = { ...state.player.player, hp: 1, injured: true };

  expect(getPlayerBattleUnit(player, state.battles, state.gameData.flags ?? {}).availability).toBe(
    'available',
  );
});
