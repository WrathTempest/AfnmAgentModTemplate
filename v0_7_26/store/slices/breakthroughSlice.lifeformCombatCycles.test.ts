import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { initCombat as initializeCombat } from '../../combat/combatActions';
import { updatePlayerStanceFromRule } from '../../combat/playerStanceHandling';
import { lifeformMap } from '../../data/life/forms/forms';
import { worldAspectMap } from '../../data/life/worldAspects';
import type { ConditionalCycle, StoredFigment, StoredStyle } from '../../types';
import { rootReducer } from '..';
import {
  addImportedFigment,
  manifestFigment,
  setWorldAspect,
  spawnIncursion,
  startLifeformCombat,
} from './breakthroughSlice';
import { updatePlayer } from './playerSlice';
import { setFlags } from './gameDataSlice';

describe('startLifeformCombat figment style cycles', () => {
  it('uses the manifested figment’s conditional cycles after their round condition matches', () => {
    const store = configureStore({
      reducer: rootReducer,
      middleware: (getDefault) =>
        getDefault({ serializableCheck: false, immutableCheck: false }),
    });
    const primarySpecies = Object.keys(lifeformMap)[0];
    const worldAspectId = Object.keys(worldAspectMap)[0];
    expect(primarySpecies).toBeDefined();
    expect(worldAspectId).toBeDefined();
    if (!primarySpecies || !worldAspectId) return;

    const cycle: ConditionalCycle = {
      id: 'late-round-cycle',
      name: 'Late round',
      position: 0,
      blocks: [{ conditions: [{ condition: 'Round', check: '>', value: 1 }] }],
      rootOperator: 'AND',
    };
    const style: StoredStyle = {
      id: 'figment-style',
      name: 'Figment style',
      stances: [
        {
          name: 'Cycle stance',
          techniques: [],
          stanceRule: { kind: 'conditionalRotation', position: 0, cycleId: cycle.id },
        },
        {
          name: 'Default stance',
          techniques: [],
          stanceRule: { kind: 'rotation', position: 0 },
        },
      ],
      conditionalCycles: [cycle],
    };
    const figment: StoredFigment = {
      id: 'manifested-figment',
      primarySpecies,
      stances: style.stances,
      currentStyle: style,
    };

    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'lifeFlourishing' }));
    store.dispatch(setFlags({}));
    store.dispatch(setWorldAspect(worldAspectId));
    store.dispatch(addImportedFigment(figment));
    const storedFigment = store.getState().breakthrough.lifeFlourishing?.storedFigments[0];
    expect(storedFigment).toBeDefined();
    if (!storedFigment) return;

    store.dispatch(
      manifestFigment({
        figmentId: storedFigment.id,
        name: 'Test Manifestation',
        year: 1,
        month: 1,
        locationName: store.getState().location.current,
      }),
    );
    store.dispatch(
      spawnIncursion({
        id: 'test-incursion',
        spawnedYear: 1,
        spawnedMonth: 1,
        kind: 'normal',
        effectiveProgress: 0,
        upgradeAmount: 1,
      }),
    );
    store.dispatch(startLifeformCombat({ kind: 'incursion', incursionIds: ['test-incursion'] }));

    const combatInput = store.getState().combat;
    expect(combatInput.player?.currentStyle?.conditionalCycles).toEqual([cycle]);

    const combat = initializeCombat(combatInput, {}, store.getState().inventory.items);
    expect(combat.playerState?.stance.name).toBe('Default stance');
    if (!combat.player || !combat.playerState) return;

    combat.playerState.currentRound = 2;
    updatePlayerStanceFromRule(combat.player, combat.playerState, combat);

    expect(combat.playerState.stance.name).toBe('Cycle stance');
  });
});
