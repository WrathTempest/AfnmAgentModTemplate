import type { EventStep } from '../../types';

/**
 * True when every step in the event stack has been consumed and the event can
 * offer the quest-completing 'Return' action. A final step whose kind hands
 * control elsewhere (its own screen or inline component that completes via its
 * own dispatch) must NOT count as the end: the screen transition keeps the
 * event UI mounted briefly after such a step becomes current, and treating it
 * as the end exposes a live 'Return' that marks the quest step complete before
 * the step has run.
 */
export const isEventAtEnd = (eventStepStack: EventStep[][], indexStack: number[]): boolean => {
  for (let i = 0; i < eventStepStack.length; i++) {
    const index = indexStack[i];
    const eventStack = eventStepStack[i];

    if (i == eventStepStack.length - 1 && eventStack[index]) {
      if (
        index < eventStack.length - 1 ||
        (index === eventStack.length - 1 &&
          (eventStack[index].kind === 'choice' ||
            eventStack[index].kind === 'combat' ||
            eventStack[index].kind === 'battle' ||
            eventStack[index].kind === 'fightCharacter' ||
            eventStack[index].kind === 'tournament' ||
            eventStack[index].kind === 'dualCultivation' ||
            eventStack[index].kind === 'stoneCutting' ||
            eventStack[index].kind === 'formationPuzzle' ||
            eventStack[index].kind === 'crafting' ||
            eventStack[index].kind === 'auction' ||
            eventStack[index].kind === 'giveItem' ||
            eventStack[index].kind === 'raiseHiddenPotential' ||
            eventStack[index].kind === 'studyItem'))
      ) {
        return false;
      }
    } else {
      if (index < eventStack.length) {
        return false;
      }
    }
  }

  return true;
};
