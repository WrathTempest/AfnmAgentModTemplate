import { TechniqueEffectCondition } from '../types/buff';
import { InventoryItemState } from '../types/reduxState';
import { evalExp } from './evalExpNoFloor';
import {
  LazyScope,
  VariableScope,
  readVar,
  readVarById,
  readVarObject,
} from './variableScope';
import { internSymbol, symbolName } from './symbolTable';
import { PillTracking, getConsumedCountByName } from '../combat/pillTracking';

export interface InventoryConditionContext {
  inventoryItems: InventoryItemState[];
  pillTracking: PillTracking;
}

const COUNT_NAME = 'count';
const COUNT_ID = internSymbol(COUNT_NAME);

/** The entity's variables plus the condition's own `count`, so an expression can
 *  compare against a threshold the mastery/harmony upgrade walk is able to move.
 *  Only built for conditions that author a count, so the common path allocates
 *  nothing. */
const withCount = (scope: VariableScope, count: number): LazyScope => ({
  get: (name) => (name === COUNT_NAME ? count : readVar(scope, name)),
  getObject: (name) => readVarObject(scope, name),
  getById: (id) => (id === COUNT_ID ? count : readVarById(scope, id, symbolName(id))),
});

export const evaluateCondition = (
  condition: TechniqueEffectCondition,
  variables: VariableScope,
  selfStacks: number,
  inventoryContext?: InventoryConditionContext,
  allyVariables?: VariableScope[],
): boolean => {
  if ('target' in condition && condition.target === 'ally') {
    if (!allyVariables?.length) return false;
    const allyCondition = { ...condition, target: undefined };
    return allyVariables.some((allyScope) =>
      evaluateCondition(allyCondition, allyScope, selfStacks, inventoryContext),
    );
  }

  switch (condition.kind) {
    case 'chance':
      return Math.random() * 100 < condition.percentage;
    case 'buff':
      const buffCount =
        condition.buff === 'self'
          ? selfStacks
          : (readVar(variables, condition.buff.name) ?? 0);
      if (condition.mode === 'more') {
        return buffCount >= condition.count;
      } else if (condition.mode === 'less') {
        return buffCount < condition.count;
      } else {
        return buffCount === condition.count;
      }
    case 'hp':
      const hpPerc = ((readVar(variables, 'hp') ?? 0) / (readVar(variables, 'maxhp') ?? 1)) * 100;
      if (condition.mode === 'more') {
        return hpPerc >= condition.percentage;
      } else if (condition.mode === 'less') {
        return hpPerc < condition.percentage;
      } else {
        return Math.floor(hpPerc) === condition.percentage;
      }
    case 'condition':
      return (
        evalExp(
          condition.condition,
          condition.count === undefined ? variables : withCount(variables, condition.count),
        ) !== 0
      );
    case 'inventoryItem': {
      if (!inventoryContext) return false;
      const { inventoryItems, pillTracking } = inventoryContext;
      const totalInInventory = inventoryItems
        .filter((i) => i.name === condition.itemName)
        .reduce((sum, i) => sum + i.stacks, 0);
      const available =
        totalInInventory - getConsumedCountByName(pillTracking, condition.itemName);
      if (condition.mode === 'more') {
        return available >= condition.count;
      } else if (condition.mode === 'less') {
        return available < condition.count;
      } else {
        return available === condition.count;
      }
    }
  }
};
