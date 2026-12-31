import { describe, expect, it } from 'vitest';
import type { EventStep, RankReactiveDialogueStep } from '../../../../types/event';
import { handleRankReactiveDialogue } from './handleRankReactiveDialogue';

const textStep = (text: string): EventStep => ({ kind: 'text', text });

const makeState = () => ({
  gameEvent: {
    eventStepStack: [[textStep('select')]],
    indexStack: [0],
  },
});

const step: RankReactiveDialogueStep = {
  kind: 'rankReactiveDialogue',
  playerBelow: [textStep('playerBelow')],
  playerEqual: [textStep('playerEqual')],
  playerAbove: [textStep('playerAbove')],
};

describe('handleRankReactiveDialogue', () => {
  it.each([
    [{ currentEventCharacterSectRankAvailable: 1, sectRankRelation: -1 }, 'playerBelow'],
    [{ currentEventCharacterSectRankAvailable: 1, sectRankRelation: 0 }, 'playerEqual'],
    [{ currentEventCharacterSectRankAvailable: 1, sectRankRelation: 1 }, 'playerAbove'],
    [{ currentEventCharacterSectRankAvailable: 0, sectRankRelation: -1 }, 'playerEqual'],
    [{ currentEventCharacterSectRankAvailable: 1, sectRankRelation: 99 }, 'playerEqual'],
  ])('selects the %s branch', (flags, expected) => {
    const state = makeState();

    expect(handleRankReactiveDialogue(state, step, flags)).toBe(true);
    expect(state.gameEvent.eventStepStack).toHaveLength(2);
    expect(state.gameEvent.eventStepStack[1][0]).toEqual({ kind: 'text', text: expected });
    expect(state.gameEvent.indexStack).toEqual([1, -1]);
  });
});
