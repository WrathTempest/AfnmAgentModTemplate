/**
 * Tests for determineCurrentScreen (src/util/determineCurrentScreen.ts)
 *
 * The function inspects slices of RootState to determine which UI screen is active,
 * following a strict priority order:
 *   newgame → combat → crafting → auction → tournament → dualCultivation →
 *   stoneCutting → event → guild → mysticalRegion → house (if on 'location') → screen
 */

import { describe, expect, it } from 'vitest';
import { determineCurrentScreen } from './determineCurrentScreen';
import type { RootState } from '../store';

// ---------------------------------------------------------------------------
// Helpers — build minimal partial RootState objects
// ---------------------------------------------------------------------------

const base = (): Partial<RootState> => ({
  newGame: { characterCreated: true } as any,
  gameEvent: { gameEvent: undefined } as any,
  combat: { playerState: undefined } as any,
  crafting: { recipe: undefined, player: undefined, progressState: undefined } as any,
  auction: { auction: undefined } as any,
  guild: { selectedGuild: undefined } as any,
  mysticalRegion: { key: undefined } as any,
  tournament: { tournamentId: undefined } as any,
  dualCultivation: { progressState: undefined } as any,
  stoneCutting: { isCutting: false } as any,
  screen: { screen: 'location' } as any,
  house: { inHouse: false } as any,
});

// ---------------------------------------------------------------------------
// newgame priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — newgame', () => {
  it('returns "newgame" when characterCreated is false', () => {
    const state = { ...base(), newGame: { characterCreated: false } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('newgame');
  });

  it('does not return "newgame" once character is created', () => {
    expect(determineCurrentScreen(base() as RootState)).not.toBe('newgame');
  });
});

// ---------------------------------------------------------------------------
// combat priority (beats crafting, event, etc.)
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — combat', () => {
  it('returns "combat" when playerState is set', () => {
    const state = { ...base(), combat: { playerState: {} } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('combat');
  });

  it('combat beats event being active', () => {
    const state = {
      ...base(),
      combat: { playerState: {} } as any,
      gameEvent: { gameEvent: { name: 'someEvent' } } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('combat');
  });
});

// ---------------------------------------------------------------------------
// crafting priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — crafting', () => {
  it('returns "crafting" when recipe, player, and progressState are all set', () => {
    const state = {
      ...base(),
      crafting: { recipe: 'r', player: {}, progressState: {} } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('crafting');
  });

  it('does not return "crafting" when only recipe is set', () => {
    const state = {
      ...base(),
      crafting: { recipe: 'r', player: undefined, progressState: undefined } as any,
    };
    expect(determineCurrentScreen(state as RootState)).not.toBe('crafting');
  });

  it('does not return "crafting" when only recipe and player are set', () => {
    const state = {
      ...base(),
      crafting: { recipe: 'r', player: {}, progressState: undefined } as any,
    };
    expect(determineCurrentScreen(state as RootState)).not.toBe('crafting');
  });
});

// ---------------------------------------------------------------------------
// auction priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — auction', () => {
  it('returns "auction" when auction is set', () => {
    const state = { ...base(), auction: { auction: {} } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('auction');
  });
});

// ---------------------------------------------------------------------------
// tournament priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — tournament', () => {
  it('returns "tournament" when a tournament is running', () => {
    const state = { ...base(), tournament: { tournamentId: 'diao-gian-liangtiao-1' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('tournament');
  });
});

// ---------------------------------------------------------------------------
// dualCultivation priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — dualCultivation', () => {
  it('returns "dualCultivation" when progressState is set', () => {
    const state = { ...base(), dualCultivation: { progressState: {} } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('dualCultivation');
  });
});

// ---------------------------------------------------------------------------
// stoneCutting priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — stoneCutting', () => {
  it('returns "stoneCutting" when isCutting is true', () => {
    const state = { ...base(), stoneCutting: { isCutting: true } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('stoneCutting');
  });

  it('does not return "stoneCutting" when isCutting is false', () => {
    const state = { ...base(), stoneCutting: { isCutting: false } as any };
    expect(determineCurrentScreen(state as RootState)).not.toBe('stoneCutting');
  });
});

// ---------------------------------------------------------------------------
// event priority (lower than stoneCutting)
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — event', () => {
  it('returns "event" when gameEvent is set and nothing higher-priority is active', () => {
    const state = {
      ...base(),
      gameEvent: { gameEvent: { name: 'someEvent' } } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('event');
  });

  it('event is overridden by stoneCutting', () => {
    const state = {
      ...base(),
      gameEvent: { gameEvent: { name: 'someEvent' } } as any,
      stoneCutting: { isCutting: true } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('stoneCutting');
  });
});

// ---------------------------------------------------------------------------
// guild priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — guild', () => {
  it('returns "guild" when selectedGuild is set', () => {
    const state = { ...base(), guild: { selectedGuild: 'craftsmen' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('guild');
  });
});

// ---------------------------------------------------------------------------
// mysticalRegion priority
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — mysticalRegion', () => {
  it('returns "mysticalRegion" when key is set', () => {
    const state = { ...base(), mysticalRegion: { key: 'someRegion' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('mysticalRegion');
  });
});

// ---------------------------------------------------------------------------
// house special case
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — house', () => {
  it('returns "house" when inHouse is true and screen is "location"', () => {
    const state = {
      ...base(),
      house: { inHouse: true } as any,
      screen: { screen: 'location' } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('house');
  });

  it('does NOT return "house" when inHouse is true but screen is not "location"', () => {
    const state = {
      ...base(),
      house: { inHouse: true } as any,
      screen: { screen: 'market' } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('market');
  });

  it('does NOT return "house" when screen is "location" but inHouse is false', () => {
    const state = {
      ...base(),
      house: { inHouse: false } as any,
      screen: { screen: 'location' } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('location');
  });
});

// ---------------------------------------------------------------------------
// fallback — returns screen value
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — fallback to screen', () => {
  it('returns the screen value when no overlays are active', () => {
    const state = { ...base(), screen: { screen: 'map' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('map');
  });

  it('returns "cultivation" screen', () => {
    const state = { ...base(), screen: { screen: 'cultivation' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('cultivation');
  });

  it('returns "mine" screen', () => {
    const state = { ...base(), screen: { screen: 'mine' } as any };
    expect(determineCurrentScreen(state as RootState)).toBe('mine');
  });
});

// ---------------------------------------------------------------------------
// priority ordering
// ---------------------------------------------------------------------------

describe('determineCurrentScreen — priority ordering', () => {
  it('combat beats crafting', () => {
    const state = {
      ...base(),
      combat: { playerState: {} } as any,
      crafting: { recipe: 'r', player: {}, progressState: {} } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('combat');
  });

  it('auction beats event', () => {
    const state = {
      ...base(),
      auction: { auction: {} } as any,
      gameEvent: { gameEvent: { name: 'e' } } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('auction');
  });

  it('tournament beats dualCultivation', () => {
    const state = {
      ...base(),
      tournament: { tournamentId: 'diao-gian-liangtiao-1' } as any,
      dualCultivation: { progressState: {} } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('tournament');
  });

  it('guild beats mysticalRegion', () => {
    const state = {
      ...base(),
      guild: { selectedGuild: 'alchemists' } as any,
      mysticalRegion: { key: 'region' } as any,
    };
    expect(determineCurrentScreen(state as RootState)).toBe('guild');
  });
});
