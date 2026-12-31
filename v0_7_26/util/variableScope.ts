/**
 * The shapes an expression scope can arrive as, and the readers that work across
 * them.
 *
 * Combat resolves variables through lazy scope objects (CombatVariables for an
 * entity's computed stats, StatScope for a buff's stat scaling); tooltips,
 * crafting and tests pass plain records. Everything that reads a variable goes
 * through {@link readVar} / {@link readVarObject} so a new lazy scope never has to
 * be special-cased at each call site.
 *
 * This lives apart from combatVariables.ts so StatScope can implement the
 * interface without importing the module that imports getActualStat.
 */
export interface LazyScope {
  get(name: string): number | undefined;
  getObject(name: string): VariableScope | undefined;
  /**
   * Resolve by interned symbol id. Callers that know a name at compile time (a
   * compiled expression, a Scaling's `stat`) intern it once and read through this,
   * which skips the string hash entirely and lets a stat become an array index.
   * Optional so a scope can inherit the string path unchanged.
   */
  getById?(id: number): number | undefined;
}

/** A lazy scope, or a plain record of already-resolved values. */
export type VariableScope = LazyScope | Record<string, number>;

/**
 * A record's values are numbers, so a callable `get` identifies a lazy scope. Used
 * instead of `instanceof` so the two lazy implementations (and any future one) are
 * handled uniformly.
 */
export const isLazyScope = (scope: VariableScope): scope is LazyScope =>
  typeof (scope as LazyScope).get === 'function';

/** Single-key read that works for either scope shape. */
export const readVar = (scope: VariableScope, name: string): number | undefined => {
  if (isLazyScope(scope)) return scope.get(name);
  const v = scope[name];
  return typeof v === 'number' ? v : undefined;
};

/**
 * Read by interned id, falling back to the name for scopes that do not implement
 * the id path (plain records, CombatVariables). `name` must be the string `id` was
 * interned from; callers hold both because they interned it themselves.
 */
export const readVarById = (
  scope: VariableScope,
  id: number,
  name: string,
): number | undefined => {
  if (isLazyScope(scope)) {
    return scope.getById !== undefined ? scope.getById(id) : scope.get(name);
  }
  const v = scope[name];
  return typeof v === 'number' ? v : undefined;
};

/**
 * Nested-object read (for `obj.prop` accessors). Returns something else readable
 * via readVar, or undefined.
 */
export const readVarObject = (scope: VariableScope, name: string): VariableScope | undefined => {
  if (isLazyScope(scope)) return scope.getObject(name);
  const v = scope[name];
  return v !== null && typeof v === 'object' ? (v as Record<string, number>) : undefined;
};
