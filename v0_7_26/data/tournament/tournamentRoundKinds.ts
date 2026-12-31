import type { TournamentConfig } from '../../types/event';
import type { TournamentRound, TournamentRoundKind } from '../../types/tournament';

/**
 * What a bracket does in each of its rounds, read off its config.
 *
 * A tournament declares `roundKinds` as one kind for the whole card or as a list
 * running from the opening round outwards. The list does not have to be as long as
 * the bracket: the last entry covers every round past its end, so `['combat',
 * 'crafting']` is "one round of steel, then the cauldron for the rest" whatever
 * size the field turns out to be.
 */
export function roundKindFor(
  config: TournamentConfig | undefined,
  roundIndex: number,
): TournamentRoundKind {
  const kinds = config?.roundKinds;
  if (!kinds) return 'combat';
  if (!Array.isArray(kinds)) return kinds;
  if (kinds.length === 0) return 'combat';
  return kinds[Math.min(Math.max(0, roundIndex), kinds.length - 1)];
}

/**
 * How many rounds a bracket runs, from the number of matches its opening round was
 * drawn with. Each round halves the field (rounding up for an odd count), so a
 * 32-match opening round is six rounds down to the final.
 */
export function tournamentRoundCount(firstRoundMatches: number): number {
  let count = 0;
  let matches = Math.max(1, firstRoundMatches);
  for (;;) {
    count++;
    if (matches <= 1) return count;
    matches = Math.ceil(matches / 2);
  }
}

/** The number of rounds this bracket runs, from the rounds it has produced so far. */
export function roundCountOf(
  previousRounds: TournamentRound[] | undefined,
  currentRound: TournamentRound | undefined,
): number {
  const first = previousRounds?.[0] ?? currentRound;
  return tournamentRoundCount(first?.matches.length ?? 1);
}

/**
 * Every kind still to be contested from `fromRoundIndex` onwards (that round
 * included), in declaration order. This is what decides which pills are on the tray
 * between rounds: a pill is only offered when a round it helps in is still to come.
 */
export function futureRoundKinds(
  config: TournamentConfig | undefined,
  fromRoundIndex: number,
  totalRounds: number,
): TournamentRoundKind[] {
  const kinds: TournamentRoundKind[] = [];
  for (let r = Math.max(0, fromRoundIndex); r < totalRounds; r++) {
    const kind = roundKindFor(config, r);
    if (!kinds.includes(kind)) kinds.push(kind);
  }
  return kinds;
}
