import type { Translatable } from '../types/translatable';
import { extractKeyAndVariables, insertNumericPlaceholders, t } from './translation';
import { extractNumericPlaceholders } from '../components/tooltip/tooltipUtils';

export interface ReqCostLineOptions {
  /** If true, returns the pre-translation template with numeric placeholders (for i18n extraction). */
  rawTemplate?: boolean;
}

/**
 * Build a cost/requirement line by embedding the actual number, extracting
 * numeric placeholders, then translating and re-inserting values.
 * Matches the same pipeline as getTechniqueTooltipString.
 */
function buildLine(
  rawStr: string,
  variables: Record<string, Translatable | number> | undefined,
  rawTemplate: boolean,
): string {
  const { template, values } = extractNumericPlaceholders(rawStr);
  if (rawTemplate) return template;
  return insertNumericPlaceholders(t(template, variables), values);
}

/** "Cost: N stack(s) of <name>BuffName</name>" */
export function getTechniqueCostLine(
  amount: number,
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Cost: <num>${amount}</num> [[${amount} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}

/** "Requires: At least N stack(s) of <name>BuffName</name>" */
export function getTechniqueRequirementAtLeastLine(
  amount: number,
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Requires: At least <num>${amount}</num> [[${amount} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}

/** "Requires: No more than N stack(s) of <name>BuffName</name>" */
export function getTechniqueRequirementNoMoreThanLine(
  amount: number,
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Requires: No more than <num>${amount}</num> [[${amount} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}

/** "Requires: Exactly N stack(s) of <name>BuffName</name>" */
export function getTechniqueRequirementExactlyLine(
  amount: number,
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Requires: Exactly <num>${amount}</num> [[${amount} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}

/** "Requires: No <name>BuffName</name>" */
export function getTechniqueRequirementNoneLine(
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Requires: No <name>${rawName}</name>`;
  const { template } = extractNumericPlaceholders(raw);
  if (opts?.rawTemplate) return template;
  return t(template, variables);
}

/** "Item Cost: N <name>ItemName</name>" */
export function getTechniqueItemCostLine(
  amount: number,
  itemDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(itemDisplayName);
  const raw = `Item Cost: <num>${amount}</num> <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}

/** "Buff Cost: N stack(s) of <name>BuffName</name>" (crafting) */
export function getCraftingTechniqueCostLine(
  amount: number,
  buffDisplayName: Translatable,
  opts?: ReqCostLineOptions,
): string {
  const { key: rawName, variables } = extractKeyAndVariables(buffDisplayName);
  const raw = `Buff Cost: <num>${amount}</num> [[${amount} | 1 : stack | stacks]] of <name>${rawName}</name>`;
  return buildLine(raw, variables, opts?.rawTemplate ?? false);
}
