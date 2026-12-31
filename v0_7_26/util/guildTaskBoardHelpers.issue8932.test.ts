/**
 * Regression tests for issue #8932:
 * "Progressing a guild locks out the earlier missions"
 *
 * Promoting a guild used to replace the task board with the new rank's
 * missions only, locking players out of any previous-rank content they had
 * not yet finished. The fix exposes the current AND last rank's missions
 * in scrollable sections with the rank name as the section title. This
 * suite pins the helper that powers that layout so the bug cannot silently
 * regress.
 */

import { describe, it, expect } from 'vitest';
import type { Guild } from '../types/guild';
import { getGuildTaskBoardMissions } from './guildTaskBoardHelpers';

const makeGuild = (): Guild => ({
  name: 'Test Guild',
  description: '',
  icon: '',
  image: '',
  backgroundLocation: '',
  screenEffect: 'dust',
  ranks: {
    0: 'Novice',
    1: 'Member',
    2: 'Officer',
    3: 'Commander',
  },
  rankShop: {},
  rankQuests: {
    1: [
      { quest: 'rank1questA', condition: '1' },
      { quest: 'rank1questB', condition: '1' },
    ],
    2: [
      { quest: 'rank2questA', condition: '1' },
      { quest: 'rank2questB', condition: '1' },
      { quest: 'rank2questC', condition: '1' },
    ],
    3: [
      { quest: 'rank3questA', condition: '1' },
      { quest: 'rank3questB', condition: '1' },
    ],
  },
  reputationToPromote: { 0: 0, 1: 5, 2: 5, 3: 5 },
  promotionQuests: {},
});

describe('getGuildTaskBoardMissions - issue #8932', () => {
  it('returns both current and last rank missions after a promotion', () => {
    const guild = makeGuild();
    const sections = getGuildTaskBoardMissions(guild, 2, {});

    // Two sections: current rank (2) on top, last rank (1) below.
    expect(sections).toHaveLength(2);
    expect(sections[0].rank).toBe(2);
    expect(sections[1].rank).toBe(1);

    // All rank-2 missions are still visible.
    expect(sections[0].missions.map((m) => m.quest)).toEqual([
      'rank2questA',
      'rank2questB',
      'rank2questC',
    ]);

    // All rank-1 missions remain reachable even after promoting past rank 1.
    expect(sections[1].missions.map((m) => m.quest)).toEqual([
      'rank1questA',
      'rank1questB',
    ]);
  });

  it('still exposes the last rank missions at rank 3', () => {
    const guild = makeGuild();
    const sections = getGuildTaskBoardMissions(guild, 3, {});

    expect(sections).toHaveLength(2);
    expect(sections[0].rank).toBe(3);
    expect(sections[0].missions.map((m) => m.quest)).toEqual([
      'rank3questA',
      'rank3questB',
    ]);
    expect(sections[1].rank).toBe(2);
    expect(sections[1].missions.map((m) => m.quest)).toEqual([
      'rank2questA',
      'rank2questB',
      'rank2questC',
    ]);
  });

  it('returns only the current rank section at rank 0 (no previous rank exists)', () => {
    const guild: Guild = {
      ...makeGuild(),
      rankQuests: {
        0: [{ quest: 'rank0questA', condition: '1' }],
      },
    };
    const sections = getGuildTaskBoardMissions(guild, 0, {});

    expect(sections).toHaveLength(1);
    expect(sections[0].rank).toBe(0);
    expect(sections[0].missions.map((m) => m.quest)).toEqual(['rank0questA']);
  });

  it('honours the per-mission condition expression when filtering', () => {
    // Use a real expression that returns 0 to hide a mission so the test
    // cannot pass accidentally: `0` is always false, `1` is always true.
    const guild: Guild = {
      ...makeGuild(),
      rankQuests: {
        1: [
          { quest: 'rank1Always', condition: '1' },
          { quest: 'rank1Hidden', condition: '0' },
        ],
        2: [
          { quest: 'rank2Always', condition: '1' },
          { quest: 'rank2Hidden', condition: '0' },
        ],
      },
    };

    const sections = getGuildTaskBoardMissions(guild, 2, {});

    expect(sections[0].missions.map((m) => m.quest)).toEqual(['rank2Always']);
    expect(sections[1].missions.map((m) => m.quest)).toEqual(['rank1Always']);
  });

  it('returns empty mission lists when a rank has no quests', () => {
    const guild: Guild = {
      ...makeGuild(),
      rankQuests: {
        1: [{ quest: 'rank1only', condition: '1' }],
      },
    };

    const sections = getGuildTaskBoardMissions(guild, 2, {});

    expect(sections).toHaveLength(2);
    expect(sections[0].missions).toEqual([]);
    expect(sections[1].missions.map((m) => m.quest)).toEqual(['rank1only']);
  });
});