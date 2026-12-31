import { describe, expect, it } from 'vitest';
import { enhancedReducer, rootReducer } from './index';
import { editStanceTutorial } from '../data/tutorial/setStanceTutorial';

const initialState = () => structuredClone(rootReducer(undefined, { type: '@@INIT' }));

describe('legacy new game tutorial migration', () => {
  it('completes and clears an active new game tutorial for Meridian Opening saves', () => {
    const savedState = initialState();
    savedState.player.player.realm = 'meridianOpening';
    savedState.tutorial.currentTutorial = editStanceTutorial;
    savedState.tutorial.currentStep = 1;

    const restored = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: savedState });

    expect(restored.gameData.flags.editStanceTutorial).toBe(1);
    expect(restored.gameData.flags.editStanceTutorialStarted).toBe(1);
    expect(restored.gameData.flags.editStanceTutorialCompleted).toBe(1);
    expect(restored.tutorial.currentTutorial).toBeUndefined();
    expect(restored.tutorial.currentStep).toBe(0);
    expect(restored.gameData.flags.legacyNewGameTutorialsMigrated).toBe(1);
  });

  it('leaves the tutorial reset available after the save has been migrated', () => {
    const savedState = initialState();
    savedState.player.player.realm = 'lifeFlourishing';
    savedState.gameData.flags = { legacyNewGameTutorialsMigrated: 1 };

    const restored = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: savedState });

    expect(restored.gameData.flags?.editStanceTutorialCompleted).toBeUndefined();
  });

  it('does not migrate tutorials before Meridian Opening', () => {
    const savedState = initialState();
    savedState.player.player.realm = 'bodyForging';

    const restored = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: savedState });

    expect(restored.gameData.flags?.editStanceTutorialCompleted).toBeUndefined();
    expect(restored.gameData.flags?.legacyNewGameTutorialsMigrated).toBeUndefined();
  });
});
