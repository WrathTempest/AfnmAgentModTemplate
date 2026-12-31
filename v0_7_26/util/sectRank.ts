import { sectRanks, type SectRank } from '../types/sect';

/** Returns the stable ordinal used by rank conditions and comparisons. */
export const getSectRankIndex = (rank: SectRank | undefined): number =>
  rank === undefined ? -1 : sectRanks.indexOf(rank);

export type SectRankRelation = -1 | 0 | 1;

/**
 * Compares the player's rank with a speaker's rank.
 *
 * A missing speaker rank returns -1 as the stable condition fallback. Content
 * that needs to distinguish an unavailable speaker should also check
 * `currentEventCharacterSectRankAvailable`.
 */
export const compareSectRanks = (
  playerRank: SectRank | undefined,
  speakerRank: SectRank | undefined,
): SectRankRelation => {
  const playerIndex = getSectRankIndex(playerRank);
  const speakerIndex = getSectRankIndex(speakerRank);
  if (playerIndex < 0 || speakerIndex < 0 || playerIndex < speakerIndex) {
    return -1;
  }
  if (playerIndex > speakerIndex) {
    return 1;
  }
  return 0;
};

export const getSectRankContext = (
  playerRank: SectRank | undefined,
  speakerRank: SectRank | undefined,
): {
  playerRankIndex: number;
  speakerRankIndex: number;
  relation: SectRankRelation;
  speakerRankAvailable: boolean;
} => {
  const playerRankIndex = getSectRankIndex(playerRank);
  const speakerRankIndex = getSectRankIndex(speakerRank);
  return {
    playerRankIndex,
    speakerRankIndex,
    relation: compareSectRanks(playerRank, speakerRank),
    speakerRankAvailable: speakerRankIndex >= 0,
  };
};

export const isSectRankAbove = (
  left: SectRank | undefined,
  right: SectRank | undefined,
): boolean => {
  const leftIndex = getSectRankIndex(left);
  const rightIndex = getSectRankIndex(right);
  return leftIndex >= 0 && rightIndex >= 0 && leftIndex > rightIndex;
};

export const isSectRankBelow = (
  left: SectRank | undefined,
  right: SectRank | undefined,
): boolean => {
  const leftIndex = getSectRankIndex(left);
  const rightIndex = getSectRankIndex(right);
  return leftIndex >= 0 && rightIndex >= 0 && leftIndex < rightIndex;
};

export const isSectRankSame = (
  left: SectRank | undefined,
  right: SectRank | undefined,
): boolean => {
  const leftIndex = getSectRankIndex(left);
  const rightIndex = getSectRankIndex(right);
  return leftIndex >= 0 && leftIndex === rightIndex;
};
