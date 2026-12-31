import { describe, it, expect } from 'vitest';
import { computeChips, type ComputeChipsParams } from './bracketChips';
import { PODIUM_FIGHTER_SCALE } from './bracketPlacements';
import type { BracketLayout, MatchLayout, RoundLayout } from './bracketLayout';
import type { BarLayout } from './bracketPlacements';
import type { FighterRef, Side } from './bracketTypes';
import type { TournamentMatch, TournamentRound } from '../../types/tournament';
import { tournamentCelestialIII } from '../../data/monsters/tournament/celestialIII/celestialIII';

/* The standings flight: when the final resolves, the champion and the runner-up leave their
 * pedestals and fly to their podiums, which draw their fighters larger than the bracket does.
 * The chip they fly as has to already carry that podium scale, because the size is tweened
 * alongside the position; a chip that flies at bracket scale and only takes the podium scale
 * once it is resting snaps to size the instant the flight ends. */

const matchLayout = (roundIndex: number, matchIndex: number): MatchLayout => ({
  roundIndex,
  matchIndex,
  left: { x: 100, y: 200 },
  right: { x: 100, y: 400 },
  winner: { x: 260, y: 300 },
  focus: { x: 180, y: 300 },
});

const roundLayout = (roundIndex: number): RoundLayout => ({
  roundIndex,
  matches: [matchLayout(roundIndex, 0)],
  bounds: { x: 0, y: 0, w: 320, h: 600 },
});

const layout: BracketLayout = { rounds: [roundLayout(0)], width: 320, height: 600 };

// Only the three podium placings have somewhere to stand; 4-8 are listed on plaques, so their
// slots are null. Slot index maps to rank as `8 - index`, so 7 is the champion.
const barLayout: BarLayout = {
  x: 1000,
  y: 0,
  width: 900,
  height: 600,
  slots: [null, null, null, null, null, { x: 1100, y: 500 }, { x: 1300, y: 500 }, { x: 1200, y: 460 }],
};

const CHAMPION: FighterRef = {
  key: 'champion',
  idle: 'champion-idle.png',
  hit: 'champion-hit.png',
  name: 'Champion',
};
const RUNNER_UP: FighterRef = {
  key: 'runner-up',
  idle: 'runner-up-idle.png',
  hit: 'runner-up-hit.png',
  name: 'Runner Up',
};

const finalMatch: TournamentMatch = {
  isPlayer: true,
  firstKey: tournamentCelestialIII[0].name,
  secondKey: tournamentCelestialIII[1].name,
  victor: 'first',
};
const finalRound: TournamentRound = { matches: [finalMatch] };

const sideFighter = (_m: TournamentMatch, side: Side): FighterRef | null =>
  side === 'first' ? CHAMPION : RUNNER_UP;

const params = (overrides: Partial<ComputeChipsParams> = {}): ComputeChipsParams => ({
  effResolving: 0,
  matchStates: ['resolved'],
  migrated: false,
  currentRound: finalRound,
  allLiveRounds: [finalRound],
  layout,
  currentCol: 0,
  currentHome: new Map(),
  sideFighter,
  placements: [null, null, null, null, null, null, RUNNER_UP, CHAMPION],
  placementByKey: new Map([
    [RUNNER_UP.key, 6],
    [CHAMPION.key, 7],
  ]),
  barLayout,
  ...overrides,
});

describe('computeChips podium flight', () => {
  it('flies the champion to the podium already carrying the podium scale', () => {
    const chips = computeChips(params());
    const champ = chips.find((c) => c.key === CHAMPION.key);

    expect(champ).toBeDefined();
    expect(champ).toMatchObject({ x: 1200, y: 460 });
    expect(champ?.scale).toBe(PODIUM_FIGHTER_SCALE[1]);
  });

  it('flies the runner-up to the podium already carrying the podium scale', () => {
    const chips = computeChips(params());
    const loser = chips.find((c) => c.key === RUNNER_UP.key);

    expect(loser).toBeDefined();
    expect(loser).toMatchObject({ x: 1300, y: 500 });
    expect(loser?.scale).toBe(PODIUM_FIGHTER_SCALE[2]);
  });

  it('leaves both at bracket scale while the match is still unresolved', () => {
    const chips = computeChips(params({ matchStates: ['unresolved'] }));

    for (const key of [CHAMPION.key, RUNNER_UP.key]) {
      const chip = chips.find((c) => c.key === key);
      expect(chip?.scale ?? 1).toBe(1);
    }
  });

  it('keeps the podium scale once the fighters are resting in the standings', () => {
    const chips = computeChips(params({ effResolving: null, currentRound: undefined }));

    expect(chips.find((c) => c.key === CHAMPION.key)?.scale).toBe(PODIUM_FIGHTER_SCALE[1]);
    expect(chips.find((c) => c.key === RUNNER_UP.key)?.scale).toBe(PODIUM_FIGHTER_SCALE[2]);
  });
});
