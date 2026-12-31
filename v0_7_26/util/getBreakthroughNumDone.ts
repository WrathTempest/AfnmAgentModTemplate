import type { Breakthrough, RequirementArgs } from '../types/breakthrough';

type BreakthroughProgressDefinition = Partial<
  Pick<Breakthrough, 'getNumDone' | 'requirements'>
>;

/**
 * Return breakthrough progress while remaining compatible with definitions
 * registered by older mods that predate the `getNumDone` callback or omit
 * requirement data.
 */
export const getBreakthroughNumDone = (
  breakthrough: BreakthroughProgressDefinition,
  args: RequirementArgs,
): number => {
  if (typeof breakthrough.getNumDone === 'function') {
    return breakthrough.getNumDone(args);
  }

  return (breakthrough.requirements ?? []).reduce(
    (count, requirement) => count + (requirement(args).done ? 1 : 0),
    0,
  );
};
