import type { TournamentRound } from '../../types/tournament';
import type { EventStep, TournamentPlacementBranch, TournamentRewardTier } from '../../types/event';
import type { ItemDesc } from '../../types/item';
import Prando from 'prando';

export interface RankBand {
  /** Best possible rank in the band (the lowest number). */
  start: number;
  /** Worst rank in the band. */
  end: number;
}

export const TOURNAMENT_PLAYER_KEY = 'player';

const matchSides = (
  match: TournamentRound['matches'][number],
): readonly [string | undefined, string | undefined] => [
  match.isPlayer ? TOURNAMENT_PLAYER_KEY : match.firstKey,
  match.secondKey,
];

/**
 * Exact final order for a completed single-elimination bracket. This mirrors the
 * visible standings shelf: same-round matches resolve in index order, with the first
 * loser filling the worst available place and each later loser filling the next place.
 */
export const getTournamentFinalStandings = (
  rounds: TournamentRound[] | undefined,
  thirdPlaceRound?: TournamentRound,
): string[] => {
  if (!rounds?.length || rounds.some((round) => round.matches.some((match) => !match.victor))) {
    return [];
  }
  const finalMatch = rounds[rounds.length - 1].matches[0];
  if (rounds[rounds.length - 1].matches.length !== 1 || !finalMatch?.victor) {
    return [];
  }
  const finalSides = matchSides(finalMatch);
  const champion = finalMatch.victor === 'first' ? finalSides[0] : finalSides[1];
  const finalist = finalMatch.victor === 'first' ? finalSides[1] : finalSides[0];
  const standings = [champion, finalist].filter((fighter): fighter is string => !!fighter);

  for (let roundIndex = rounds.length - 2; roundIndex >= 0; roundIndex -= 1) {
    for (const match of [...rounds[roundIndex].matches].reverse()) {
      const sides = matchSides(match);
      const loser = match.victor === 'first' ? sides[1] : sides[0];
      if (loser) {
        standings.push(loser);
      }
    }
  }
  const thirdPlace = thirdPlaceRound?.matches[0];
  if (thirdPlace) {
    if (!thirdPlace.victor) return [];
    const sides = matchSides(thirdPlace);
    const third = thirdPlace.victor === 'first' ? sides[0] : sides[1];
    const fourth = thirdPlace.victor === 'first' ? sides[1] : sides[0];
    if (third && fourth) {
      return [
        ...standings.slice(0, 2),
        third,
        fourth,
        ...standings.slice(2).filter((key) => key !== third && key !== fourth),
      ];
    }
  }
  return standings;
};

/** Randomly assigns third and fourth place from the semifinal losers using the tournament seed. */
export const assignThirdPlace = (
  rounds: TournamentRound[],
  seed: number,
): TournamentRound | undefined => {
  const semifinal = rounds[rounds.length - 2];
  if (!semifinal || semifinal.matches.length !== 2) return undefined;
  const losers = semifinal.matches.flatMap((match) => {
    if (!match.victor) return [];
    const sides = matchSides(match);
    const loser = sides[match.victor === 'first' ? 1 : 0];
    return loser ? [loser] : [];
  });
  if (losers.length !== 2) return undefined;
  if (losers[1] === TOURNAMENT_PLAYER_KEY) losers.reverse();
  const rng = new Prando(`${seed}:third-place`);
  const victor = rng.next() < 0.5 ? 'first' : 'second';
  return {
    matches: [
      {
        isPlayer: losers[0] === TOURNAMENT_PLAYER_KEY,
        firstKey: losers[0] === TOURNAMENT_PLAYER_KEY ? undefined : losers[0],
        secondKey: losers[1],
        victor,
      },
    ],
  };
};

/**
 * How many rounds the player has won. A round holds the player's own bout at match 0, and only
 * resolved rounds are in `previousRounds`, so the round being fought right now never counts.
 */
export const playerRoundsWon = (previousRounds: TournamentRound[] | undefined): number =>
  (previousRounds ?? []).filter((r) => r.matches[0]?.isPlayer && r.matches[0]?.victor === 'first')
    .length;

/**
 * The placement band the player currently sits in: the ranks they would finish among if they
 * lost their next match. It climbs as they win (the losers of each round share a band), so a
 * champion reads {1,1} and, before the first bout, the bottom band. Null when there is no
 * bracket yet. Round one holds the whole field, so its match count gives the bracket size: a
 * round of m matches is 2m fighters, i.e. log2(2m) = log2(m) + 1 rounds in total.
 */
export const getRankBand = (
  previousRounds: TournamentRound[] | undefined,
  currentRound: TournamentRound | undefined,
  thirdPlaceRound?: TournamentRound,
): RankBand | null => {
  const thirdPlace = thirdPlaceRound?.matches[0];
  if (thirdPlace?.isPlayer && thirdPlace.victor) {
    const rank = thirdPlace.victor === 'first' ? 3 : 4;
    return { start: rank, end: rank };
  }
  const firstRound = previousRounds?.[0] ?? currentRound;
  const firstMatches = firstRound?.matches.length ?? 0;
  if (firstMatches <= 0) return null;
  const totalRounds = Math.round(Math.log2(firstMatches)) + 1;

  const roundsWon = playerRoundsWon(previousRounds);

  if (roundsWon >= totalRounds) return { start: 1, end: 1 };
  const k = roundsWon + 1;
  return { start: Math.pow(2, totalRounds - k) + 1, end: Math.pow(2, totalRounds - k + 1) };
};

/**
 * Everything a fighter finishing at `rank` actually carries home, not just the rung they landed
 * on. The payout pays every tier whose cutoff the rank clears (`placement <= tier.placementMin`
 * in eventSlice), so a champion collects all four rungs: purses add up and an item appearing on
 * several rungs merges into one stack count. Tiers are walked shallowest-first (top eight down to
 * champion) so the merged list reads in ladder order. Returns zero money and no items for a rank
 * too low to place.
 */
export const cumulativeRewardsForRank = (
  rank: number,
  tiers: TournamentRewardTier[],
): { money: number; favour: number; items: ItemDesc[] } => {
  const earned = [...tiers]
    .filter((tier) => rank <= tier.placementMin)
    .sort((a, b) => b.placementMin - a.placementMin);

  const money = earned.reduce((total, tier) => total + (tier.money ?? 0), 0);
  const favour = earned.reduce((total, tier) => total + (tier.favour ?? 0), 0);

  // Copies, never the authored reward data: these get their stacks summed in place.
  const byName = new Map<string, ItemDesc>();
  const items: ItemDesc[] = [];
  for (const tier of earned) {
    for (const item of tier.items) {
      const existing = byName.get(item.name);
      if (existing) {
        existing.stacks = (existing.stacks ?? 1) + (item.stacks ?? 1);
      } else {
        const copy: ItemDesc = { ...item, stacks: item.stacks ?? 1 };
        byName.set(item.name, copy);
        items.push(copy);
      }
    }
  }

  return { money, favour, items };
};

/** Selects the most specific authored consequence earned by a final placement. */
export const placementStepsForRank = (
  rank: number | undefined,
  branches: TournamentPlacementBranch[] | undefined,
): EventStep[] => {
  if (rank === undefined || !branches) return [];
  return (
    [...branches]
      .filter((branch) => rank <= branch.placementMin)
      .sort((a, b) => a.placementMin - b.placementMin)[0]?.steps ?? []
  );
};
