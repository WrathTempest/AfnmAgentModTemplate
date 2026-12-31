import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { EventStep, FormationPuzzleStep } from '../../../../types';
import { initFormationPuzzle } from '../../formationPuzzleSlice';
import { parseFormationLayout } from '../../../../util/parseFormationLayout';
import { formationsLearned } from '../../../../data/flags/unlockFlags';
import { learningFormations } from '../../../../data/quests/learningFormationsQuest';
import { t } from '../../../../util/translation';

export const handleFormationPuzzle = (
  state: RootState,
  nextEvent: FormationPuzzleStep,
): boolean => {
  if (nextEvent.displayName) {
    state.gameEvent.textHistory.push({
      text: `&gt; <i style="color: grey">${t('Formation: {name}', { name: nextEvent.displayName })}...</i>`,
      sfx: 'Text',
    });
  }

  if (!state.gameData.flags[formationsLearned] && !nextEvent.isTutorial) {
    const text = t(
      `Glyphs cover the surface in channels carved with a precision you can barely follow. You will need to find someone to <span style="color: gold">teach you about formations</span> before you can begin to understand them.`,
    );

    const steps: EventStep[] = [{ kind: 'text', text }];
    if (!state.quests.quests.some((e) => e.name === learningFormations.name)) {
      steps.push({ kind: 'quest', quest: learningFormations.name });
    }
    steps.push(...nextEvent.failure);

    // Push the sub-stack and keep advancing (return true) so the loop runs the
    // first pushed step through its handler and renders it, exactly like
    // handleConditional. The new frame starts at -1 (not 0) so doSingleAdvance's
    // post-step increment lands it on the first child; pushing 0 here would
    // leave that step "current" but unprocessed, so it is silently skipped.
    state.gameEvent.eventStepStack.push(steps);
    state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
    state.gameEvent.indexStack.push(-1);

    return true;
  }

  const { cells, prePlaced } = parseFormationLayout(nextEvent.layout);

  initFormationPuzzle(state.formationPuzzle, {
    active: {
      flagPrefix: nextEvent.flagPrefix,
      displayName: nextEvent.displayName,
      cells,
      pool: nextEvent.pool,
      winCondition: nextEvent.winCondition,
    },
    prePlaced,
    eventStateSnapshot: cloneDeep(state.gameEvent),
  });

  // Do not advance: the formation puzzle step stays current so the puzzle
  // screen takes over via determineCurrentScreen.
  return false;
};
