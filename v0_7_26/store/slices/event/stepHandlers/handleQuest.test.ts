import { describe, it, expect } from 'vitest';
import type { RootState } from '../../..';
import type { AddQuestStep } from '../../../../types/event';
import { unseenCalamity } from '../../../../data/quests/moHaolang/unseenCalamity';

/**
 * Regression test for the duplicate quest log entry bug.
 *
 * Reported in issue #7439: every time the player talked to Mo Haolang and
 * picked "Explain your dealings with Tidao Feng", an extra entry for the
 * Unseen Calamity quest appeared in the quest log. The event pipeline routes
 * `kind: 'quest'` steps through `handleQuest`, which originally appended a
 * fresh quest progress entry every time without checking whether one already
 * existed. Any re-triggered event (mod interaction, repeated dialogue, etc.)
 * therefore stacked duplicates. The fix is to skip the append when the quest
 * is already on the player's log.
 */

import { handleQuest } from './handleQuest';

const makeState = (existingQuests: string[] = []): RootState =>
  ({
    quests: {
      quests: existingQuests.map((name) => ({
        name,
        seenUpTo: -1,
        completed: [],
        killTally: {},
        raidsComplete: 0,
      })),
    },
    gameEvent: { textHistory: [] },
  }) as unknown as RootState;

describe('handleQuest - duplicate prevention', () => {
  it('adds the quest when it is not already on the log', () => {
    const state = makeState();

    const step = {
      kind: 'quest',
      quest: unseenCalamity.name,
    } as unknown as AddQuestStep;

    handleQuest(state, step);

    const matches = state.quests.quests.filter((q) => q.name === unseenCalamity.name);
    expect(matches).toHaveLength(1);
  });

  it('does NOT add a duplicate when the same quest is granted twice', () => {
    // Reproduces issue #7439: re-entering the Mo Haolang "Explain your dealings
    // with Tidao Feng" dialogue (or any other path that re-fires the same
    // `kind: 'quest'` step) must not stack a second quest log entry.
    const state = makeState([unseenCalamity.name]);

    const step = {
      kind: 'quest',
      quest: unseenCalamity.name,
    } as unknown as AddQuestStep;

    handleQuest(state, step);

    const matches = state.quests.quests.filter((q) => q.name === unseenCalamity.name);
    expect(matches).toHaveLength(1);
  });

  it('shows an "already have the quest" message when re-granted', () => {
    // Per review feedback on PR #7453, the duplicate-prevention branch should
    // still surface some feedback so the player understands why nothing
    // changed in their quest log.
    const state = makeState([unseenCalamity.name]);

    const step = {
      kind: 'quest',
      quest: unseenCalamity.name,
    } as unknown as AddQuestStep;

    handleQuest(state, step);

    expect(state.gameEvent.textHistory).toHaveLength(1);
    const entry = state.gameEvent.textHistory[0];
    expect(entry.quest).toBe(unseenCalamity.name);
    expect(entry.text).toContain('already have');
    expect(entry.text).toContain('Unseen Calamity');
  });

  it('does NOT stack duplicates across many re-triggers', () => {
    // Stacks three back-to-back additions: this matches the duplicated quest
    // log screenshot in issue #7439, where "Unseen Calamity - Tomb of Lu Bu
    // Lin" appeared multiple times in succession.
    const state = makeState();

    const step = {
      kind: 'quest',
      quest: unseenCalamity.name,
    } as unknown as AddQuestStep;

    handleQuest(state, step);
    handleQuest(state, step);
    handleQuest(state, step);

    const matches = state.quests.quests.filter((q) => q.name === unseenCalamity.name);
    expect(matches).toHaveLength(1);
    // First push is the "Gained quest" message; the two re-grants each push
    // the "already have" message. Total should be three entries, not four.
    expect(state.gameEvent.textHistory).toHaveLength(3);
    expect(state.gameEvent.textHistory[0].text).toContain('Gained quest');
    expect(state.gameEvent.textHistory[1].text).toContain('already have');
    expect(state.gameEvent.textHistory[2].text).toContain('already have');
  });
});
