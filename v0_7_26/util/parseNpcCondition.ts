type ComparisonOp = '<' | '==' | '>' | '!=';

export interface ParsedCondition {
  condition: string;
  check: ComparisonOp;
  value: number;
}

/** Reverse of flag(): convert "Empowered_Blood" back to "Empowered Blood". */
const unflag = (flagged: string): string => flagged.replace(/_/g, ' ');

/**
 * Parse a resolved NPC condition string into a structured condition.
 *
 * NPC conditions are template literals that resolve at import time, e.g.
 *   `${flag(empoweredBlood.name)} < 2`  →  "Empowered_Blood < 2"
 *
 * This parser reverses the mapping from `buildSingleConditionExpression`
 * so the resulting ConditionalStoredRule round-trips correctly.
 * Condition names are stored in unflagged form (spaces, not underscores)
 * since `buildSingleConditionExpression` calls `flag()` when building
 * the evalExp expression.
 */
export const parseNpcCondition = (conditionStr: string): ParsedCondition | undefined => {
  // Match: <lhs> <operator> <number>
  // Operators ordered longest-first so != and == match before < or >
  const match = conditionStr.trim().match(/^(.+?)\s*(!=|==|<|>)\s*([\d.]+)$/);
  if (!match) return undefined;

  const lhs = match[1].trim();
  const check = match[2] as ComparisonOp;
  const rawValue = parseFloat(match[3]);

  if (lhs === 'hp/maxhp') {
    return { condition: 'Health', check, value: Math.round(rawValue * 100) };
  }
  if (lhs === 'toxicity/maxtoxicity') {
    return { condition: 'Toxicity', check, value: Math.round(rawValue * 100) };
  }
  if (lhs === 'barrier/maxbarrier') {
    return { condition: 'Barrier', check, value: Math.round(rawValue * 100) };
  }
  if (lhs === 'qiDroplets') {
    return { condition: 'Qi Droplets', check, value: rawValue };
  }
  if (lhs === 'missingQiDroplets') {
    return { condition: 'Missing Qi Droplets', check, value: rawValue };
  }
  if (lhs === 'target.hp/target.maxhp') {
    return { condition: 'Enemy Health', check, value: Math.round(rawValue * 100) };
  }
  if (lhs.startsWith('target.')) {
    return { condition: `Target: ${unflag(lhs.substring(7))}`, check, value: rawValue };
  }

  // Default: flag/buff name on self, stored in unflagged form
  return { condition: unflag(lhs), check, value: rawValue };
};
