import type { Buff } from '../types/buff';
import { evalExp } from './evalExpNoFloor';

/** Builds the shared expression scope used by buff tooltip conditions. */
export function getBuffTooltipConditionVariables(
  buff: Buff,
  variables: Record<string, number>,
): Record<string, number> {
  let stateValues = buff.internalState;
  if (!stateValues && buff.initialState) {
    stateValues = Object.fromEntries(
      Object.entries(buff.initialState).map(([key, expression]) => [
        key,
        evalExp(expression, variables),
      ]),
    );
  }

  return {
    ...variables,
    ...(buff.storedValues ?? {}),
    ...(stateValues ?? {}),
    stacks: buff.stacks,
  };
}
