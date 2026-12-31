/**
 * Shared registry that connects CombatScreen's React state to the mod API.
 *
 * CombatScreen calls updateCurrentCombatState() on every render with the
 * current combatState. modAPI.combat.getCombatState() reads from this registry.
 * This allows mods to access the REAL current combat state, not a Redux snapshot.
 */

import { modHooksRegistry } from './modHooks';
import type { CurrentCombatState, CombatLogView } from '../types/combat';

let currentCombatState: CurrentCombatState | undefined = undefined;
let currentCombatLog: CombatLogView = [];
let combatStateSetter: ((state: CurrentCombatState) => void) | null = null;

export function updateCurrentCombatState(state: CurrentCombatState): void {
  currentCombatState = state;
}

export function getCurrentCombatState(): CurrentCombatState | undefined {
  return currentCombatState;
}

export function getModCombatState(): CurrentCombatState | undefined {
  return modHooksRegistry.getReplayState() ?? currentCombatState;
}

export function updateCurrentCombatLog(log: CombatLogView): void {
  currentCombatLog = log;
}

export function getCurrentCombatLog(): CombatLogView {
  return modHooksRegistry.getReplayState()?.combatLog ?? currentCombatLog;
}

export function isInCombat(): boolean {
  return currentCombatState !== undefined && currentCombatState.playerState !== undefined;
}

export function setCombatState(state: CurrentCombatState): void {
  if (combatStateSetter && !modHooksRegistry.getReplayState()) {
    combatStateSetter(state);
  }
}

export function registerCombatStateSetter(setter: (state: CurrentCombatState) => void): () => void {
  combatStateSetter = setter;
  return () => {
    if (combatStateSetter !== setter) return;
    combatStateSetter = null;
    currentCombatState = undefined;
    currentCombatLog = [];
  };
}
