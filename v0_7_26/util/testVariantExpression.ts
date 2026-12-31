import { isSymbolNode } from 'mathjs';
import { DOT_SEP, evalExpNoFloor, parseExpression, RNG_SYMBOL } from './evalExpNoFloor';

/**
 * Result of dry-running a pose-variant condition expression against the
 * merged variable context available to the variant editor.
 *
 * Used by the CustomImageUploadDialog's "test" button to surface parse errors,
 * unresolved symbols (with "did you mean" hints), and the raw evaluated value
 * so authors can iterate on conditions without launching a combat/crafting
 * session just to check what their expression resolves to.
 */
export interface ExpressionTestResult {
  /** True when mathjs parsed the expression without throwing. */
  parsed: boolean;
  /** True/false when the expression evaluated cleanly; null when it didn't. */
  truthy: boolean | null;
  /** The raw evaluated number (NaN when eval failed). */
  value: number;
  /** Plain symbol names used in the expression that aren't in the context. */
  missing: string[];
  /** Parse or eval error message, if any. */
  error: string | null;
  /** "Did you mean" suggestions keyed by missing symbol. */
  suggestions: Record<string, string[]>;
}

/**
 * Compute Levenshtein distance between two strings. Used to suggest similar
 * variable names when an expression references an unknown symbol.
 */
const levenshtein = (a: string, b: string): number => {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev: number[] = new Array(b.length + 1);
  const curr: number[] = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      const del = (prev[j] ?? 0) + 1;
      const ins = (curr[j - 1] ?? 0) + 1;
      const sub = (prev[j - 1] ?? 0) + cost;
      curr[j] = Math.min(del, ins, sub);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j] ?? 0;
  }
  return prev[b.length] ?? 0;
};

/**
 * For each unresolved symbol, pick up to 3 keys from the variable context that
 * are close enough (Levenshtein distance > 0 and <= half the symbol's length)
 * to be plausibly what the author meant.
 */
const buildSuggestions = (missing: string[], knownKeys: string[]): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const m of missing) {
    const lowerM = m.toLowerCase();

    // The variable exists but the author used different capitalisation: surface
    // the correctly-cased key(s) as the suggestion.
    const caseMatches = knownKeys.filter((k) => k.toLowerCase() === lowerM);
    if (caseMatches.length > 0) {
      out[m] = caseMatches;
    } else {
      const candidates = knownKeys
        .map((k) => ({ k, d: levenshtein(k.toLowerCase(), lowerM) }))
        .filter(({ d }) => d > 0 && d <= Math.max(2, Math.floor(m.length / 2)))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map(({ k }) => k);
      if (candidates.length > 0) out[m] = candidates;
    }
  }
  return out;
};

/** Keep qualified reads distinct so a rule can test hp and target.hp independently. */
export const inspectExpression = (expression: string) => {
  const parsed = parseExpression(expression);
  const symbols = new Set<string>();
  parsed.traverse((node, path) => {
    if (isSymbolNode(node) && path !== 'fn' && node.name !== RNG_SYMBOL) {
      symbols.add(node.name.replace(DOT_SEP, '.'));
    }
  });
  return { parsed, symbols: [...symbols] };
};

/**
 * Dry-run a pose-variant condition expression against a variable context.
 * Returns a result describing parse success, the raw evaluated value, any
 * missing symbols, and "did you mean" suggestions.
 *
 * Implementation mirrors `evalExpNoFloor`'s preprocessing (&& → and,
 * || → or, dot-notation rewriting) so the symbol set this function reports
 * matches the symbols that runtime actually tries to resolve.
 */
export const testVariantExpression = (
  exp: string,
  variables: Record<string, unknown>,
): ExpressionTestResult => {
  const trimmed = exp.trim();
  if (trimmed === '') {
    return { parsed: true, truthy: null, value: 0, missing: [], error: null, suggestions: {} };
  }

  // Plain numeric literals always parse and evaluate cleanly.
  const asNum = Number(trimmed);
  if (!isNaN(asNum)) {
    return {
      parsed: true,
      truthy: asNum !== 0,
      value: asNum,
      missing: [],
      error: null,
      suggestions: {},
    };
  }

  let referenced: string[];
  try {
    referenced = inspectExpression(trimmed).symbols.flatMap((symbol) => symbol.split('.'));
  } catch (err) {
    return {
      parsed: false,
      truthy: null,
      value: NaN,
      missing: [],
      error: err instanceof Error ? err.message : String(err),
      suggestions: {},
    };
  }

  const knownKeys: string[] = [];
  for (const k of Object.keys(variables)) {
    if (typeof variables[k] === 'number') knownKeys.push(k);
  }
  const seen = new Set<string>();
  const missing: string[] = [];
  for (const sym of referenced) {
    if (seen.has(sym)) continue;
    seen.add(sym);
    // Object-valued keys (e.g. `target` when `target.hp` is referenced) are
    // not numeric but still resolve at runtime via dot-access, so don't flag
    // them as missing.
    const v = variables[sym];
    if (v === undefined || v === null) {
      missing.push(sym);
    }
  }

  // Run the actual evaluation against the same context the runtime uses so the
  // returned value matches what players will see in-game.
  let value: number;
  try {
    value = evalExpNoFloor(trimmed, variables as Record<string, number>);
  } catch (err) {
    return {
      parsed: true,
      truthy: null,
      value: NaN,
      missing,
      error: err instanceof Error ? err.message : String(err),
      suggestions: buildSuggestions(missing, knownKeys),
    };
  }

  return {
    parsed: true,
    truthy: value !== 0,
    value,
    missing,
    error: null,
    suggestions: buildSuggestions(missing, knownKeys),
  };
};
