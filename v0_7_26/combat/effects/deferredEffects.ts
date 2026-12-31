import type { Buff, BuffEffect, CombatEntity } from '../../types';
import type { CurrentCombatState } from '../../types/combat';
import type { BuffTriggerData, executeBuffFunc } from './executeBuffRef';

interface DeferredBuffExecution {
  effects: BuffEffect[];
  buff: Buff;
  source: CombatEntity;
  target: CombatEntity;
  parentBuffs: string[];
  triggerData?: BuffTriggerData;
  parentPath?: string;
}

interface DeferredEffectScope {
  depth: number;
  flushing: boolean;
  entries: DeferredBuffExecution[];
}

type ScopeKind = 'effect' | 'roundStart';
const scopes = {
  effect: new WeakMap<CurrentCombatState, DeferredEffectScope>(),
  roundStart: new WeakMap<CurrentCombatState, DeferredEffectScope>(),
};

const getScope = (combatState: CurrentCombatState, kind: ScopeKind): DeferredEffectScope => {
  const existing = scopes[kind].get(combatState);
  if (existing) return existing;

  const scope: DeferredEffectScope = { depth: 0, flushing: false, entries: [] };
  scopes[kind].set(combatState, scope);
  return scope;
};

export const beginDeferredEffectScope = (
  combatState: CurrentCombatState,
  kind: ScopeKind = 'effect',
): void => {
  getScope(combatState, kind).depth += 1;
};

export const enqueueDeferredBuffExecution = (
  combatState: CurrentCombatState,
  execution: DeferredBuffExecution,
  kind: ScopeKind = 'effect',
): void => {
  // Outside round start, defer to the enclosing effect chain as usual.
  const scope =
    kind === 'roundStart' && scopes.roundStart.get(combatState)?.depth
      ? getScope(combatState, 'roundStart')
      : getScope(combatState, 'effect');
  scope.entries.push({
    ...execution,
    // The parent chain is a recursion guard, so it must be a snapshot from the
    // moment defer ran rather than a reference that can change before flush.
    parentBuffs: [...execution.parentBuffs],
    triggerData: execution.triggerData
      ? {
          ...execution.triggerData,
          context: execution.triggerData.context ? { ...execution.triggerData.context } : undefined,
        }
      : undefined,
  });
};

export const endDeferredEffectScope = (
  combatState: CurrentCombatState,
  executeBuff: executeBuffFunc,
  kind: ScopeKind = 'effect',
): void => {
  const scope = getScope(combatState, kind);
  scope.depth -= 1;
  if (scope.depth !== 0 || scope.flushing) return;

  scope.flushing = true;
  // Keep the scope open while flushing so nested executeBuff calls do not
  // start a second flush. Deferred effects added during this flush join the
  // same FIFO queue and run after the current entry.
  scope.depth = 1;
  try {
    while (scope.entries.length > 0) {
      const entry = scope.entries.shift();
      if (!entry) continue;
      executeBuff(
        entry.effects,
        entry.buff,
        entry.source,
        entry.target,
        combatState,
        entry.parentBuffs,
        entry.triggerData,
        entry.parentPath,
      );
    }
  } finally {
    scope.depth = 0;
    scope.flushing = false;
  }
};
