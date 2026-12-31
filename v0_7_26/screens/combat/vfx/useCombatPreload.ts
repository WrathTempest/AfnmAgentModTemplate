import { useContext, useEffect, useRef } from 'react';
import { SfxManagerContext } from '../../../components/audio/AudioManagerContext';
import { VfxContext } from '../../../components/contexts/vfx/vfxContext';
import type { InventoryItemState } from '../../../types/reduxState';
import { combatPreloadContent, type CombatPreloadState } from './combatPreloadPlan';
import { combatPreloadTasks, runCombatPreload, yieldCombatPreload } from './combatPreload';
import { preloadActionProgram } from './actionSpriteRenderer';
import { retainCombatVfxResources } from './vfxRenderer';

/** Prioritise opening assets in the background. Loading never gates combat. */
export function useCombatPreload(
  state: CombatPreloadState,
  inventory: readonly InventoryItemState[],
): void {
  const audio = useContext(SfxManagerContext);
  const { quality } = useContext(VfxContext);
  const snapshot = useRef({ state, inventory });
  const complete = Boolean(state.combatState);
  const { prepareSfx, preloadSfx, retainSfx, stopCombatSfx } = audio;
  useEffect(() => {
    const release = retainCombatVfxResources();
    return () => {
      stopCombatSfx?.();
      release();
    };
  }, [stopCombatSfx]);
  useEffect(() => {
    if (complete) return;
    const controller = new AbortController();
    const releases: (() => void)[] = [];
    const prepare =
      prepareSfx ??
      (async (files: readonly string[]) => {
        preloadSfx?.(files);
      });
    const { state, inventory } = snapshot.current;
    void (async () => {
      // Paint the fight before collecting and decoding its dependencies.
      await yieldCombatPreload();
      if (controller.signal.aborted) return;
      if (quality !== 'off') preloadActionProgram();
      const opening = await combatPreloadTasks(
        combatPreloadContent(state, inventory, true),
        quality,
        true,
        prepare,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const retainOpening = retainSfx?.(opening.sounds);
      if (retainOpening) releases.push(retainOpening);
      const openingJobs = runCombatPreload(opening.tasks, 2, controller.signal);
      await yieldCombatPreload();
      if (controller.signal.aborted) return;
      const later = await combatPreloadTasks(
        combatPreloadContent(state, inventory, false),
        quality,
        false,
        prepare,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const openingKeys = new Set(opening.tasks.map((task) => task.key ?? task.name));
      const laterTasks = later.tasks.filter((task) => !openingKeys.has(task.key ?? task.name));
      // Later dependencies do not wait on the opening queue or duplicate its stalled jobs.
      const failures = (
        await Promise.all([openingJobs, runCombatPreload(laterTasks, 2, controller.signal)])
      ).flat();
      if (!controller.signal.aborted && failures.length)
        await runCombatPreload(failures, 1, controller.signal);
    })().catch((error: unknown) => {
      console.warn('Combat background preload failed', error);
    });
    return () => {
      controller.abort();
      for (const release of releases) release();
    };
  }, [prepareSfx, preloadSfx, retainSfx, quality, complete]);
}
