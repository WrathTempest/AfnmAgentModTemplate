import { describe, expect, it } from 'vitest';
import { evalExp } from '../../../util/evalExpNoFloor';
import { tidaoFengBadPath, tidaoFengBadPathMonth, tidaoFengFinalQuestAvailable } from '../../quests/questFlags';
import { tidaoFengBadPathEvent5Trigger } from './tidaoFengBadPathEvent5';

/**
 * Issue #9067: the disciple's "worried about Elder Feng's quarters" dialogue
 * (`tidaoFengBadPathEvent5`) was firing even after the first elder had banished
 * Tidao Feng and the player had been given the "The Corrupted Elder" quest.
 *
 * Event 7 (the banishment + quest grant) flips `tidaoFengFinalQuestAvailable`
 * to 1; the disciple dialogue's trigger must refuse to fire once that flag is
 * set, otherwise the player gets a scene about fears that Elder Feng is doing
 * something terrible in her quarters *after* she has already been banished.
 *
 * The fix lives in the trigger string of `tidaoFengBadPathEvent5Trigger`. The
 * test below drives the same expression evaluator the spawn code uses, so it
 * exercises real behaviour rather than asserting on the trigger string itself.
 */

const evalTrigger = (flags: Record<string, number>): number =>
  evalExp(tidaoFengBadPathEvent5Trigger.trigger, flags);

const baseFlags = (overrides: Record<string, number> = {}): Record<string, number> => ({
  // Bad path has been entered, and the first month of the bad path was set
  // 20 in-game months ago, comfortably past both the >6 and >12 month gates.
  [tidaoFengBadPath]: 1,
  [tidaoFengBadPathMonth]: 0,
  month: 20,
  ...overrides,
});

describe('tidaoFengBadPathEvent5 - disciple worries gate (issue #9067)', () => {
  it('still fires while the corruption is still a sect-internal rumour', () => {
    const fires = evalTrigger(baseFlags({ [tidaoFengFinalQuestAvailable]: 0 })) !== 0;
    expect(fires).toBe(true);
  });

  it('does not fire once the first elder has banished Tidao Feng and the corrupted-elder quest is on the log', () => {
    // Event 7 sets the `tidaoFengFinalQuestAvailable` global when the first
    // elder strips Tidao Feng of her title and hands the player the final
    // confrontation quest. Once that flag is set the disciple must stop
    // approaching the player with worries about her quarters.
    const fires = evalTrigger(baseFlags({ [tidaoFengFinalQuestAvailable]: 1 })) !== 0;
    expect(fires).toBe(false);
  });
});
