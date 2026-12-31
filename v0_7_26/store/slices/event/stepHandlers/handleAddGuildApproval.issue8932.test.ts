/**
 * Regression tests for issue #8932:
 * "Progressing a guild locks out the earlier missions" (reward split half).
 *
 * The first PR of #8932 kept previous-rank missions visible after a
 * promotion but deferred the reward split. The expected behaviour, per
 * the issue:
 *
 *   "Missions under the current rank should NOT give any favour for
 *    promotion, only the new rank, but can be run from the unique tokens
 *    for the shop."
 *
 * The `addGuildApproval` event step carries a `maxRank` set by the quest
 * creator (the rank the mission was registered under on the board). Once
 * the player has promoted past that rank, the step is suppressed at
 * completion time. This is the author-intent approach; the rule lives on
 * the event step itself rather than being looked up from the rankQuests
 * structure.
 *
 * These tests are written against values the broken code would NOT
 * produce (zero approval delta and a textHistory that contains no
 * "+N approval" line) so they fail before the fix and pass after.
 */

import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import type { AddGuildApprovalStep } from '../../../../types/event';
import { handleAddGuildApproval } from './handleAddGuildApproval';

interface HarnessState extends RootState {
  guild: RootState['guild'] & {
    guildRanks?: Record<string, number>;
    guildApproval?: Record<string, number>;
  };
}

const GUILD = 'TestGuild';

const makeState = (overrides?: {
  currentRank?: number;
  approval?: number;
}): HarnessState => {
  return {
    inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0, favoritedItems: [] },
    player: { player: { knownTechniques: [], craftingTechniques: [] } },
    breakthrough: { lifeFlourishing: { manifestation: undefined } },
    gameEvent: { textHistory: [] },
    guild: {
      guildRanks: { [GUILD]: overrides?.currentRank ?? 2 },
      guildApproval: { [GUILD]: overrides?.approval ?? 0 },
    },
  } as unknown as HarnessState;
};

describe('handleAddGuildApproval - maxRank field on event step (issue #8932)', () => {
  it('grants approval when the player is at or below the step maxRank', () => {
    // The mission is registered at rank 2 (maxRank: 2); the player is at
    // rank 2, so the approval still counts toward promotion.
    const state = makeState({ currentRank: 2, approval: 5 });
    const step: AddGuildApprovalStep = {
      kind: 'addGuildApproval',
      amount: '3',
      guild: GUILD,
      maxRank: 2,
    };

    handleAddGuildApproval(state, step, {});

    expect(state.guild.guildApproval?.[GUILD]).toBe(8);
    expect(state.gameEvent.textHistory).toHaveLength(1);
    expect(state.gameEvent.textHistory[0].text).toContain(GUILD);
  });

  it('grants approval when the player is below the step maxRank', () => {
    // Player has not yet promoted to the mission's rank, so the approval
    // applies normally.
    const state = makeState({ currentRank: 1, approval: 0 });
    const step: AddGuildApprovalStep = {
      kind: 'addGuildApproval',
      amount: '4',
      guild: GUILD,
      maxRank: 2,
    };

    handleAddGuildApproval(state, step, {});

    expect(state.guild.guildApproval?.[GUILD]).toBe(4);
    expect(state.gameEvent.textHistory).toHaveLength(1);
  });

  it('skips approval when the player has promoted past the step maxRank', () => {
    // The mission is a rank 2 mission (maxRank: 2) but the player is now
    // at rank 3. The completion still runs (so other rewards drop), but
    // the approval grant is suppressed. This is the core of the reward
    // split.
    const state = makeState({ currentRank: 3, approval: 5 });
    const step: AddGuildApprovalStep = {
      kind: 'addGuildApproval',
      amount: '3',
      guild: GUILD,
      maxRank: 2,
    };

    handleAddGuildApproval(state, step, {});

    expect(state.guild.guildApproval?.[GUILD]).toBe(5);
    expect(state.gameEvent.textHistory).toHaveLength(0);
  });

  it('grants approval when maxRank is unset (NPC dialogue addGuildApproval path)', () => {
    // The Star Observers Token Redeem interaction and other NPC dialogue
    // paths emit addGuildApproval without maxRank to mean "always grant".
    // The handler must leave that branch intact.
    const state = makeState({ currentRank: 5, approval: 1 });
    const step: AddGuildApprovalStep = {
      kind: 'addGuildApproval',
      amount: '2',
      guild: GUILD,
    };

    handleAddGuildApproval(state, step, {});

    expect(state.guild.guildApproval?.[GUILD]).toBe(3);
    expect(state.gameEvent.textHistory).toHaveLength(1);
  });

  it('skips approval at rank 0 when the mission maxRank is 0', () => {
    // Edge case: a rank 0 mission should never grant approval once the
    // player has promoted past rank 0 (every current or higher rank
    // triggers the skip).
    const state = makeState({ currentRank: 1, approval: 7 });
    const step: AddGuildApprovalStep = {
      kind: 'addGuildApproval',
      amount: '3',
      guild: GUILD,
      maxRank: 0,
    };

    handleAddGuildApproval(state, step, {});

    expect(state.guild.guildApproval?.[GUILD]).toBe(7);
    expect(state.gameEvent.textHistory).toHaveLength(0);
  });
});