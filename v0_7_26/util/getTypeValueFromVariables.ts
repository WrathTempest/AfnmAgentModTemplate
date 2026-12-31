import { TechniqueElement } from '../types';
import { VariableScope, readVar, readVarObject } from './variableScope';

export const getTypeValueFromVariables = (
  variables: VariableScope,
  field: 'Affinity' | 'Boost',
  types: TechniqueElement[],
  noneType?: string,
): number => {
  if (types.length === 1 && types[0] === 'none') {
    const base = readVar(variables, field === 'Boost' ? 'noneBoost' : 'noneAffinity') ?? 0;
    if (!noneType) return base / 100;
    const bonuses = readVarObject(
      variables,
      field === 'Boost' ? 'noneTypeBoosts' : 'noneTypeAffinities',
    );
    const bonus = bonuses && readVar(bonuses, noneType);
    if (bonus === undefined) return base / 100;
    return (field === 'Boost' ? base + bonus : Math.max(base, bonus)) / 100;
  }

  const allTypes = [...new Set(types.filter((e) => e !== 'none'))];

  if (allTypes.length === 0) {
    return 0;
  }

  const values = allTypes.map((type) => (readVar(variables, type + field) ?? 0) / 100);

  if (types.includes('none')) {
    // if affinity, return average
    if (field === 'Affinity') {
      return values.reduce((acc, value) => acc + value, 0) / values.length;
    }

    // Mixed school effects that include neutral do not receive elemental boosts.
    return 0;
  }

  if (field === 'Affinity') {
    // return max
    return Math.max(...values);
  }

  // if boost, return sum
  return values.reduce((acc, value) => acc + value, 0);
};
