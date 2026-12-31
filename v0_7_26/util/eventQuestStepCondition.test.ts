import { describe, expect, it } from 'vitest';
import type { QuestProgressState } from '../types/quest';
import { unsettledPlateau } from '../data/quests/exaltedQuests/unsettledPlateau';
import { unsettledPlateauMessageTrigger } from '../data/events/exaltedTrigger/unsettledPlateauMessageEvent';
import { isGameEventQuestStepSatisfied } from './eventQuestStepCondition';

const progress = (completed: number[]): QuestProgressState => ({
  name: unsettledPlateau.name,
  seenUpTo: completed.at(-1) ?? -1,
  completed,
  killTally: {},
  raidsComplete: 0,
});

describe('Unsettled Plateau message event quest step condition', () => {
  const gameEvent = unsettledPlateauMessageTrigger.event;

  it('is configured for the step where the player should meet the First Elder', () => {
    expect(unsettledPlateau.steps[4].kind).toBe('speakToCharacter');
    expect(gameEvent.requiredQuestStep).toEqual({ questName: unsettledPlateau.name, stepIndex: 4 });
  });

  it('allows the event while the player is on that step', () => {
    expect(
      isGameEventQuestStepSatisfied(gameEvent.requiredQuestStep, [progress([0, 1, 2, 3])], {}),
    ).toBe(true);
  });

  it('rejects the event after the player has advanced past that step', () => {
    expect(
      isGameEventQuestStepSatisfied(gameEvent.requiredQuestStep, [progress([0, 1, 2, 3, 4])], {}),
    ).toBe(false);
  });

  it('rejects the event after the quest is complete or no longer active', () => {
    const completedSteps = unsettledPlateau.steps.map((_step, index) => index);
    expect(
      isGameEventQuestStepSatisfied(gameEvent.requiredQuestStep, [progress(completedSteps)], {}),
    ).toBe(false);
    expect(isGameEventQuestStepSatisfied(gameEvent.requiredQuestStep, [], {})).toBe(false);
  });
});
