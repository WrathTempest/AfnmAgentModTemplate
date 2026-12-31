import type { BattleSnapshot } from '../types/battleSimulation';

function isDefinitionObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function freezeDefinition(value: unknown, seen = new WeakSet<object>()): void {
  if (!isDefinitionObject(value) || seen.has(value)) return;
  seen.add(value);
  for (const child of Object.values(value)) freezeDefinition(child, seen);
  Object.freeze(value);
}

/** Inspector frames own runtime values, but reuse detached, frozen content definitions. */
export class BattleInspectionSnapshots {
  private definitions = new WeakMap<object, object>();

  private remember(value: object): void {
    if (this.definitions.has(value)) return;
    const copy: object = structuredClone(value);
    freezeDefinition(copy);
    this.definitions.set(value, copy);
  }

  private copyRuntime(value: unknown, copies: Map<object, object>): unknown {
    if (!isDefinitionObject(value)) return value;
    const existing = this.definitions.get(value) ?? copies.get(value);
    if (existing) return existing;
    if (Array.isArray(value)) {
      const copy: unknown[] = [];
      copies.set(value, copy);
      const children: readonly unknown[] = value;
      for (const child of children) copy.push(this.copyRuntime(child, copies));
      return copy;
    }
    const copy: Record<string, unknown> = {};
    copies.set(value, copy);
    for (const key of Object.keys(value)) {
      const child = this.copyRuntime(value[key], copies);
      if (key === '__proto__')
        Object.defineProperty(copy, key, {
          value: child,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      else copy[key] = child;
    }
    return copy;
  }

  capture(state: BattleSnapshot): BattleSnapshot {
    this.remember(state.encounter);
    this.remember(state.formation);
    this.remember(state.roster);
    for (const actor of state.actors) {
      this.remember(actor.definition);
      if (actor.creation) this.remember(actor.creation);
      if (actor.cast) this.remember(actor.cast.context.art);
      for (const status of actor.statuses) {
        this.remember(status.definition);
        this.remember(status.art);
      }
      for (const modifier of actor.modifiers) this.remember(modifier.context.art);
      for (const resource of Object.values(actor.resources))
        for (const source of Object.values(resource.sources ?? {}))
          this.remember(source.context.art);
    }
    for (const event of state.visuals) this.remember(event.art);
    for (const effect of state.effects) this.remember(effect.context.art);
    for (const field of state.fields) this.remember(field.context.art);
    for (const treasure of state.treasures ?? []) this.remember(treasure.definition);
    // BattleSnapshot contains saveable records and arrays. Copy that data
    // directly without lodash's per-property prototype and tag inspection.
    const copy: BattleSnapshot & Record<string, unknown> = { ...state };
    const copies = new Map<object, object>([[state, copy]]);
    for (const [key, value] of Object.entries(state)) copy[key] = this.copyRuntime(value, copies);
    return copy;
  }
}
