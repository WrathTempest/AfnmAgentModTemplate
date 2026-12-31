import type { RootState } from '../store';
import { determineCurrentScreen } from './determineCurrentScreen';

const diagnosticActionTypes = new Set([
  'RESTORE_STATE',
  'location/changeCurrentLocation',
  'combat/initCombat',
  'combat/cleanupCombat',
  'crafting/initCrafting',
  'crafting/finishCrafting',
  'crafting/clearCrafting',
  'crafting/executeTechnique',
  'crafting/consumePill',
  'event/initEvent',
  'event/endEvent',
  'event/updateState',
  'formationPuzzle/placeFormationNode',
  'formationPuzzle/rotateFormationNode',
  'formationPuzzle/removeFormationNode',
  'formationPuzzle/changeFormationLayout',
  'formationPuzzle/cleanupFormationPuzzle',
]);

// Internal updates only contribute counts. Even meaningful actions can be
// automated, so retain at most one per type per second rather than flooding IPC.
export function createActionDiagnosticFilter() {
  const lastRecorded = new Map<string, number>();
  const suppressed = new Map<string, number>();
  return {
    shouldRecord(type: string, now: number): boolean {
      const meaningful = diagnosticActionTypes.has(type) || type.startsWith('screen/');
      const previous = lastRecorded.get(type);
      if (meaningful && (previous === undefined || now - previous >= 1000)) {
        if (lastRecorded.size >= 100) lastRecorded.clear();
        lastRecorded.set(type, now);
        return true;
      }
      const key = suppressed.has(type) || suppressed.size < 100 ? type : '[other action types]';
      suppressed.set(key, (suppressed.get(key) ?? 0) + 1);
      return false;
    },
    takeSuppressed(): Record<string, number> {
      const counts = Object.fromEntries(suppressed);
      suppressed.clear();
      return counts;
    },
  };
}

const actionFilter = createActionDiagnosticFilter();

export type DiagnosticValue =
  | string
  | number
  | boolean
  | null
  | DiagnosticValue[]
  | { [key: string]: DiagnosticValue };

// Traverse only a small part of action parameters. Never serialize a save or
// walk an entire entity graph on the dispatch path.
export function diagnosticParameters(value: unknown, depth = 0): DiagnosticValue {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') return value.slice(0, 256);
  if (typeof value !== 'object') return String(value);
  if (depth >= 2) return Array.isArray(value) ? `[Array(${value.length})]` : '[Object]';
  if (Array.isArray(value))
    return value.slice(0, 8).map((item) => diagnosticParameters(item, depth + 1));
  const result: Record<string, DiagnosticValue> = {};
  let count = 0;
  for (const key in value) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
    if (count++ >= 12) {
      result['...'] = '[Truncated]';
      break;
    }
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    result[key] =
      descriptor && 'value' in descriptor
        ? diagnosticParameters(descriptor.value, depth + 1)
        : '[Accessor]';
  }
  return result;
}

export function recordGameAction(
  action: { type: string },
  state: RootState,
  saveName?: string,
  batched = false,
): void {
  if (typeof window === 'undefined' || !window.gameDiagnostics || action.type.includes('Viewport'))
    return;
  if (!actionFilter.shouldRecord(action.type, Date.now())) return;
  try {
    const bulkState =
      action.type === 'RESTORE_STATE' ||
      action.type === 'debug/commitState' ||
      action.type === 'batch/commitState';
    const message = JSON.stringify({
      timestamp: Date.now(),
      saveName,
      screen: determineCurrentScreen(state),
      location: state.location.current,
      event: state.gameEvent.gameEvent
        ? {
            quest: state.gameEvent.sourceQuest,
            step: state.gameEvent.indexStack.slice(0, 12),
            character: state.gameEvent.character,
          }
        : undefined,
      recipe: state.crafting.recipe?.name,
      combat: state.combat.playerState ? state.combat.combatTitle : undefined,
      action: action.type,
      phase: 'before-reducer',
      batched,
      suppressedSincePreviousEntry: actionFilter.takeSuppressed(),
      parameters: bulkState ? '[State payload omitted]' : diagnosticParameters(action),
    });
    if (message.length <= 16384) window.gameDiagnostics.recordAction(message);
  } catch {
    // Diagnostics must never interrupt dispatch, including for modded actions.
  }
}
