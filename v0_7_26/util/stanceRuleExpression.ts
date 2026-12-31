import {
  isConstantNode,
  isFunctionNode,
  isOperatorNode,
  isSymbolNode,
  type MathNode,
} from 'mathjs';
import type { RuleVariable } from '../types/entity';
import { DOT_SEP, evalExp, evalExpNoFloor, RNG_SYMBOL } from './evalExpNoFloor';
import { compileToBytecode } from './expressionBytecode';
import { inspectExpression, testVariantExpression } from './testVariantExpression';
import { t } from './translation';
import type { LazyScope } from './variableScope';

export const RULE_VAR_PREFIX = 'Var: ';
const reserved = new Set([
  'and',
  'or',
  'not',
  'xor',
  'mod',
  'to',
  'in',
  'true',
  'false',
  'null',
  'undefined',
  'NaN',
  'Infinity',
  'end',
  'target',
  RNG_SYMBOL,
  'min',
  'max',
  'abs',
  'floor',
  'ceil',
  'sqrt',
  'sign',
]);

export const validRuleVariableName = (name: string): boolean =>
  /^[A-Za-z_]\w*$/.test(name) &&
  !name.includes(DOT_SEP) &&
  !reserved.has(name) &&
  !Object.hasOwn(Object.prototype, name);

interface PreparedRule {
  expression: string;
  inputs: string[];
  variables: Map<string, string>;
}

// Limit the expanded size too. Repeated references can otherwise double it at every declaration.
const MAX_LENGTH = 16384;

/** Resolve only symbol nodes, preserving precedence and leaving function names and target reads intact. */
export const prepareStanceExpression = (
  source: string,
  vars: RuleVariable[],
  known?: ReadonlySet<string>,
): PreparedRule | { error: string } => {
  const definitions = new Map<string, string>();
  const variables = new Map<string, string>();
  const resolving = new Set<string>();
  const inputs = new Set<string>();
  const tooLong = () => new Error(t('The expanded expression is too long.'));
  const unsupported = () =>
    new Error(t('Use numbers, variables, arithmetic, comparisons and logical operators.'));

  function expand(text: string): string {
    if (!text.trim()) throw new Error(t('Enter an expression.'));
    if (text.length > MAX_LENGTH) throw tooLong();
    if (text.includes(DOT_SEP) || /[{}#'";]/.test(text)) throw unsupported();
    const normalized = text
      .trim()
      .replace(/&&|\|\|/g, ' $& ')
      .replace(/\s+/g, ' ');
    const { parsed, symbols } = inspectExpression(normalized);
    for (const symbol of symbols) {
      if (definitions.has(symbol)) continue;
      const key = symbol.replace(/^target\./, '');
      const aggregate = symbol.match(/^(instances_\w+)_\d+$/)?.[1];
      if (
        !/^[A-Za-z_]\w*$/.test(key) ||
        Object.hasOwn(Object.prototype, key) ||
        (known && !known.has(symbol) && !(aggregate && known.has(aggregate)))
      ) {
        throw new Error(t('Unknown variable {name}.', { name: symbol }));
      }
      inputs.add(symbol);
    }
    // Player input must stay within the numeric combat evaluator's supported subset.
    // In particular, never run assignments or arbitrary mathjs calls from imported rules.
    parsed.traverse((node) => {
      if (isOperatorNode(node) && node.implicit) throw new Error(t('Use * for multiplication.'));
      if (isFunctionNode(node) && !Object.hasOwn(Math, node.fn.name)) throw unsupported();
      if (isConstantNode(node) && typeof node.value !== 'boolean' && !Number.isFinite(node.value)) {
        throw unsupported();
      }
    });
    if (!compileToBytecode(normalized)) throw unsupported();
    let size = 0;
    const expanded = parsed.toString({
      handler(node: MathNode) {
        if (!isSymbolNode(node)) return;
        const name = node.name.replace(DOT_SEP, '.');
        if (definitions.has(name)) {
          const replacement = '(' + resolve(name) + ')';
          size += replacement.length;
          if (size > MAX_LENGTH) throw tooLong();
          return replacement;
        }
        return name;
      },
    });
    if (expanded.length > MAX_LENGTH) throw tooLong();
    // Dry-run each declaration and the full rule in the editor only. Use nonzero
    // placeholders so a ratio can be checked before the player enters test values.
    if (known) {
      const sample = Object.fromEntries(
        Array.from(inputs, (name) => [name.replace(/^target\./, ''), 1]),
      );
      const checked = testVariantExpression(expanded, { ...sample, target: sample });
      if (checked.error) throw new Error(checked.error);
    }
    return expanded;
  }

  function resolve(name: string): string {
    const cached = variables.get(name);
    if (cached !== undefined) return cached;
    if (resolving.has(name)) throw new Error(t('Circular reference to {name}.', { name }));
    resolving.add(name);
    const result = expand(definitions.get(name) ?? '');
    resolving.delete(name);
    variables.set(name, result);
    return result;
  }

  let current = '';
  try {
    for (const { name, expression } of vars) {
      if (!validRuleVariableName(name)) return { error: t('Use a variable name such as ratio.') };
      if (definitions.has(name) || known?.has(name)) {
        return { error: t('The name {name} is already in use.', { name }) };
      }
      definitions.set(name, expression);
    }
    for (const name of definitions.keys()) {
      current = name;
      resolve(name);
    }
    current = '';
    const expression = expand(source);
    return { expression, inputs: [...inputs], variables };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { error: current ? t('{name}: {message}', { name: current, message }) : message };
  }
};

/** Same lazy reads and final flooring as stance selection, with no writes to combat state. */
export const testStanceExpression = (rule: PreparedRule, values: Record<string, number>) => {
  const target: LazyScope = { get: (key) => values['target.' + key], getObject: () => undefined };
  const scope: LazyScope = {
    get: (key) => values[key],
    getObject: (key) => (key === 'target' ? target : undefined),
  };
  return {
    matches: !!evalExp(rule.expression, scope),
    variables: Array.from(rule.variables, ([name, formula]) => ({
      name,
      value: evalExpNoFloor(formula, scope),
    })),
  };
};
