import { Guild, GuildMission } from '../types/guild';
import { evalExp } from './evalExpNoFloor';

/**
 * A single rank's worth of missions for display in the guild task board.
 * The task board shows one of these per rank that is still accessible to the
 * player (the current rank and, when one exists, the rank below it), so a
 * promotion never strands missions the player was previously able to take.
 */
export interface GuildTaskBoardSection {
  /** Numeric rank key (matches `Guild.rankQuests` keys). */
  rank: number;
  /** Mission definitions to surface under the section header. */
  missions: GuildMission[];
}

/**
 * Returns the missions that should appear on a guild's task board at the
 * given rank. Sections are returned in display order: the current rank is
 * listed first so the just-unlocked promotions appear at the top, with the
 * previous rank's missions underneath so they remain selectable after a
 * promotion. Used by `GuildScreen` to render two scrollable rank sections.
 */
export const getGuildTaskBoardMissions = (
  guild: Guild,
  currentRank: number,
  flags: Record<string, number>,
): GuildTaskBoardSection[] => {
  const sections: GuildTaskBoardSection[] = [];

  const collectForRank = (rank: number): GuildTaskBoardSection => ({
    rank,
    missions: (guild.rankQuests[rank] ?? []).filter((m) => evalExp(m.condition, flags)),
  });

  // Current rank first so the new content is visible immediately on promotion.
  sections.push(collectForRank(currentRank));

  // Then the previous rank, if any. Without this, promoting ranks up would
  // lock the player out of the missions they had just been able to accept
  // (issue #8932).
  if (currentRank > 0) {
    sections.push(collectForRank(currentRank - 1));
  }

  return sections;
};