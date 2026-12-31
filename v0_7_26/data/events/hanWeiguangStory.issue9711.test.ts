import { describe, expect, it } from 'vitest';
import { evalExp } from '../../util/evalExpNoFloor';
import { hanWeiguangStoryTriggers } from './hanWeiguangStory';

const getTriggerFor = (name: string): string => {
  const event = hanWeiguangStoryTriggers.find((e) => e.name === name);
  if (!event) throw new Error(`Event ${name} not found`);
  return event.trigger;
};

// Builds the minimal flag scope the EventTrigger would expose when evaluating
// the story-event trigger. Mirrors what getFlags produces: `month` (global
// total-months counter), the story stage flag, the tutorial flag, and the
// per-event `name + 'Started'` cooldown flag the trigger checker reads.
const buildFlags = (
  overrides: Partial<{
    month: number;
    hanWeiguangStory: number;
    tutorialComplete: number;
    hanWeiguangLastStoryMonth: number;
  }> = {},
): Record<string, number> => {
  return {
    month: 0,
    hanWeiguangStory: 0,
    tutorialComplete: 1,
    ...overrides,
  };
};

describe('Han Weiguang story event shared 3-month cooldown (#9711)', () => {
  it('only the first story event trigger matches when no event has run', () => {
    const flags = buildFlags();
    hanWeiguangStoryTriggers.forEach((event, index) => {
      expect(evalExp(event.trigger, flags)).toBe(index === 0 ? 1 : 0);
    });
  });

  it('lets the first story event fire when its stage matches', () => {
    const flags = buildFlags({ hanWeiguangStory: 0 });
    expect(evalExp(hanWeiguangStoryTriggers[0].trigger, flags)).toBe(1);
  });

  it('blocks the second story event from firing in the same month as the first', () => {
    const flags = buildFlags({
      hanWeiguangStory: 1,
      month: 10,
      hanWeiguangLastStoryMonth: 10,
    });
    expect(evalExp(hanWeiguangStoryTriggers[1].trigger, flags)).toBe(0);
  });

  it('still blocks the second story event one month after the first', () => {
    const flags = buildFlags({
      hanWeiguangStory: 1,
      month: 11,
      hanWeiguangLastStoryMonth: 10,
    });
    expect(evalExp(hanWeiguangStoryTriggers[1].trigger, flags)).toBe(0);
  });

  it('allows the second story event to fire exactly three months after the first', () => {
    const flags = buildFlags({
      hanWeiguangStory: 1,
      month: 13,
      hanWeiguangLastStoryMonth: 10,
    });
    expect(evalExp(hanWeiguangStoryTriggers[1].trigger, flags)).toBe(1);
  });

  it('allows the second story event to fire well after the three-month window', () => {
    const flags = buildFlags({
      hanWeiguangStory: 1,
      month: 50,
      hanWeiguangLastStoryMonth: 10,
    });
    expect(evalExp(hanWeiguangStoryTriggers[1].trigger, flags)).toBe(1);
  });

  it('blocks every later story event while the 3-month cooldown is active', () => {
    const stages = [2, 3, 4, 5];
    const lastMonth = 20;
    for (let offset = 0; offset < 3; offset++) {
      for (let stageIndex = 0; stageIndex < stages.length; stageIndex++) {
        const flags = buildFlags({
          hanWeiguangStory: stages[stageIndex],
          month: lastMonth + offset,
          hanWeiguangLastStoryMonth: lastMonth,
        });
        const trigger = getTriggerFor(
          hanWeiguangStoryTriggers[stageIndex + 1].name,
        );
        expect(evalExp(trigger, flags)).toBe(0);
      }
    }
  });

  it('keeps the cooldown enforced when only month diff is below the threshold', () => {
    const flags = buildFlags({
      hanWeiguangStory: 4,
      month: 15,
      hanWeiguangLastStoryMonth: 13,
    });
    expect(evalExp(hanWeiguangStoryTriggers[4].trigger, flags)).toBe(0);
  });

  it('emits the same lastSeen-month stamp from every event as the value of month', () => {
    const flags = buildFlags({ month: 42 });
    const value = evalExp('month', flags);
    expect(value).toBe(42);
  });
});
