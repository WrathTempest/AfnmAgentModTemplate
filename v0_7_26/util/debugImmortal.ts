/**
 * Session-only debug toggle for combat immortality. Held as a module-level
 * global (not a game flag) so it never persists to the save file and resets to
 * off whenever the app is reloaded. When enabled, createPlayerCombatEntity
 * grants the player a buff with 100% damage reduction.
 */
import { invalidatePlayerEntityCaches } from './playerEntityCacheRevision';

let debugImmortal = false;

export const getDebugImmortal = (): boolean => debugImmortal;

export const setDebugImmortal = (value: boolean): void => {
  if (debugImmortal === value) return;
  debugImmortal = value;
  invalidatePlayerEntityCaches();
};
