/**
 * Reproduces the vanished-quest bug in The Recorded Working (and every other
 * quest event that ends on a formationPuzzle step).
 *
 * The event's step list is [text, text, formationPuzzle]. When the player
 * advances onto the formationPuzzle step, the puzzle screen opens via an async
 * 180ms fade (AppRouter doTransition), so the event UI stays mounted briefly
 * with the puzzle step current. isEventAtEnd must report NOT-at-end for that
 * state: if it reports at-end, useEventContinueAction exposes the 'Return'
 * action, and a click / Enter press / skip-seen-dialogue auto-advance in the
 * transition window dispatches markQuestEventComplete before the puzzle has
 * run. The quest step completes silently, and after the puzzle's failure
 * branch (give up -> exit with preventQuestStepCompletion) the quest is
 * removed by removeCompletedQuests as if it had been finished.
 */
import { describe, expect, it } from 'vitest';
import type { EventStep, FormationPuzzleStep, TextStep } from '../../types';
import { isEventAtEnd } from './isEventAtEnd';

const text = (body: string): TextStep => ({ kind: 'text', text: body });

const formationPuzzle = (): FormationPuzzleStep => ({
  kind: 'formationPuzzle',
  flagPrefix: 'testWorking',
  displayName: 'Test Working',
  layout: '. . .',
  pool: { nodes: [], glyphs: [] },
  winCondition: [],
  success: [text('success')],
  failure: [text('failure'), { kind: 'exit', preventQuestStepCompletion: true }],
});

describe('isEventAtEnd', () => {
  it('does not treat a final formationPuzzle step as the end of the event', () => {
    const steps: EventStep[] = [text('intro'), text('kneel'), formationPuzzle()];

    // Player has just advanced onto the puzzle step (index 2 of 3).
    expect(isEventAtEnd([steps], [2])).toBe(false);
  });

  it('does not treat a final stoneCutting step as the end of the event', () => {
    const steps: EventStep[] = [text('intro'), { kind: 'stoneCutting', realm: 'bodyForging' }];

    expect(isEventAtEnd([steps], [1])).toBe(false);
  });

  it('is not at end while a mid-stack step remains', () => {
    const steps: EventStep[] = [text('intro'), text('kneel')];

    expect(isEventAtEnd([steps], [0])).toBe(false);
  });

  it('is at end once a plain final step has been consumed', () => {
    const steps: EventStep[] = [text('intro'), text('kneel')];

    expect(isEventAtEnd([steps], [2])).toBe(true);
  });

  it('is at end after an exit step cleared the stacks', () => {
    expect(isEventAtEnd([], [])).toBe(true);
  });
});
