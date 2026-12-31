import type { GameDialogFC, PlayerComponentFC } from '../types/components';
import type { ModReduxAPI } from '../types/mod';
import type { useInventoryFilters } from '../components/game/inventory/useInventoryFilters';

/**
 * Registry for mod-API components that would otherwise create a module import
 * cycle: `GameDialog` renders `ModUISlot`, which builds the mod API via
 * `useModReduxAPI`. The recipe components also render `GameDialog`.
 *
 * These components are registered once at app startup (see
 * `registerModComponents.ts`, imported by the app root) and read at call time.
 */
export interface ModCoreComponents {
  GameDialog: GameDialogFC;
  PlayerComponent: PlayerComponentFC;
  useItemActions: ModReduxAPI['useItemActions'];
  useInventoryFilters: typeof useInventoryFilters;
  VirtualInventoryGrid: ModReduxAPI['components']['VirtualInventoryGrid'];
  recipes: ModReduxAPI['components']['recipes'];
}

let registered: ModCoreComponents | null = null;

export const registerModCoreComponents = (components: ModCoreComponents): void => {
  registered = components;
};

export const getModCoreComponents = (): ModCoreComponents => {
  if (!registered) {
    throw new Error(
      '[Mod API] Core mod components accessed before registration. Ensure registerModComponents is imported at the app root.',
    );
  }
  return registered;
};
