import { describe, it, expect } from 'vitest';
import type { RootState } from '../store';
import { determineCurrentScreen } from './determineCurrentScreen';
import { extractScreenFromSave } from '../../electron/main/extractScreenFromSave';

// Guards against drift between determineCurrentScreen (renderer, typed RootState) and
// extractScreenFromSave (electron main, raw save JSON). Both must classify the same
// save state identically. If you add a screen branch to one, add it here and to both.

// A baseline save state with a character created and parked on the location screen.
// Each case below overrides only the slices that should trigger a specific screen.
const baseState: Record<string, unknown> = {
  newGame: { characterCreated: true },
  combat: {},
  crafting: {},
  auction: {},
  tournament: {},
  dualCultivation: {},
  stoneCutting: {},
  formationPuzzle: {},
  gameEvent: {},
  guild: {},
  soulShardDelve: {},
  mysticalRegion: {},
  expedition: {},
  house: { inHouse: false },
  screen: { screen: 'location' },
};

const merge = (override: Record<string, unknown>): Record<string, unknown> => ({
  ...baseState,
  ...override,
});

const cases: { name: string; state: Record<string, unknown> }[] = [
  { name: 'character not created', state: merge({ newGame: { characterCreated: false } }) },
  { name: 'plain location', state: baseState },
  { name: 'combat', state: merge({ combat: { playerState: {} } }) },
  {
    name: 'crafting',
    state: merge({ crafting: { recipe: {}, player: {}, progressState: {} } }),
  },
  { name: 'auction', state: merge({ auction: { auction: {} } }) },
  { name: 'tournament', state: merge({ tournament: { tournamentId: 'diao-gian-liangtiao-1' } }) },
  { name: 'dualCultivation', state: merge({ dualCultivation: { progressState: {} } }) },
  { name: 'stoneCutting', state: merge({ stoneCutting: { isCutting: true } }) },
  { name: 'formationPuzzle', state: merge({ formationPuzzle: { active: {} } }) },
  { name: 'event', state: merge({ gameEvent: { gameEvent: {} } }) },
  { name: 'guild', state: merge({ guild: { selectedGuild: {} } }) },
  { name: 'soulShardDelve', state: merge({ soulShardDelve: { delveKey: 'k' } }) },
  { name: 'mysticalRegion', state: merge({ mysticalRegion: { key: 'r' } }) },
  { name: 'expedition', state: merge({ expedition: { name: 'e' } }) },
  { name: 'house', state: merge({ house: { inHouse: true }, screen: { screen: 'location' } }) },
  { name: 'house but not on location', state: merge({ house: { inHouse: true }, screen: { screen: 'market' } }) },
];

describe('extractScreenFromSave matches determineCurrentScreen', () => {
  for (const { name, state } of cases) {
    it(name, () => {
      const fromRenderer = determineCurrentScreen(state as unknown as RootState);
      const fromMain = extractScreenFromSave(state);
      expect(fromMain).toBe(fromRenderer);
    });
  }
});
