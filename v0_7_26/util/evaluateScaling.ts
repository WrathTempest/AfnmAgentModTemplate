import { evalExpNoFloor } from './evalExpNoFloor';
import { Scaling } from '../types/stat';
import { flag } from './flag';
import { VariableScope, readVar, readVarObject } from './variableScope';

const referencesMaxHealth = (value: string | undefined): boolean =>
  value !== undefined && /\bmaxhp\b/.test(value);

/** Whether a scaling derives its amount from a percentage of maximum health. */
export const isMaxHealthBasedScaling = (scaling: Scaling): boolean =>
  scaling.stat === 'maxhp' ||
  referencesMaxHealth(scaling.scaling) ||
  referencesMaxHealth(scaling.customScaling?.scaling) ||
  referencesMaxHealth(scaling.eqn) ||
  referencesMaxHealth(scaling.additiveEqn);

// Helper to resolve dot notation in variable lookups (e.g., 'target.buffName')
export const resolveScalingVariable = (
  key: string,
  variables: VariableScope,
): number | undefined => {
  if (key.includes('.')) {
    // A flat dotted value is an explicit override. Tooltip generation uses
    // this to render per-unit scaling (for example, one target buff stack)
    // while retaining the nested target's live values for other lookups.
    const override = readVar(variables, key);
    if (override !== undefined) {
      return override;
    }

    const parts = key.split('.');
    let current: VariableScope | undefined = variables;
    let value: number | undefined;
    for (let i = 0; i < parts.length; i++) {
      if (!current) break;
      if (i === parts.length - 1) {
        value = readVar(current, parts[i]);
      } else {
        current = readVarObject(current, parts[i]);
      }
    }
    if (value !== undefined) {
      return value;
    }
    return undefined;
  }
  return readVar(variables, key) ?? readVar(variables, flag(key));
};

export const evaluateScaling = (
  scaling: Scaling,
  variables: VariableScope,
  stanceLength: number,
  preMaxTransform?: (value: number) => number,
  ignoreMax?: boolean,
  // Skip the |x| > 10 floor so callers can derive an exact percentage (e.g.
  // a self-scaling stat where the evaluated value would be floored before
  // being divided by the base stat to recover the percent). Crafting stat
  // tooltips use this to avoid rounding the displayed percentage down by
  // one when the player stat pushes 0.06 * statValue past 10 (issue #10808).
  ignoreFloor?: boolean | 'combatAmount',
): number => {
  let output = scaling.value;

  if (scaling.stat) {
    output *= readVar(variables, scaling.stat) ?? 1;
  }

  if (scaling.scaling) {
    let scalingValue = resolveScalingVariable(scaling.scaling, variables) ?? 0;
    if (scaling.scalingMax) {
      const sMax = evaluateScaling(
        scaling.scalingMax,
        variables,
        stanceLength,
        undefined,
        false,
        ignoreFloor === 'combatAmount' ? ignoreFloor : undefined,
      );
      if (sMax < 0) {
        scalingValue = Math.max(scalingValue, sMax);
      } else {
        scalingValue = Math.min(scalingValue, sMax);
      }
    }
    output *= scalingValue;
  }

  if (scaling.eqn) {
    output *= evalExpNoFloor(scaling.eqn, variables);
  }

  if (scaling.isItem) {
    output *= 1 + (readVar(variables, 'itemEffectiveness') ?? 0) * 0.01;
  }

  if (scaling.scalesWithCharisma) {
    const multiplier = readVar(variables, 'charismaMultiplier') ?? 1;
    const pivot = scaling.charismaScalingPivot ?? 0;
    output = pivot + (output - pivot) * multiplier;
  }

  if (scaling.customScaling) {
    const addScaleVar = resolveScalingVariable(scaling.customScaling.scaling, variables) ?? 0;
    output *= 1 + scaling.customScaling.multiplier * addScaleVar;
  }

  if (scaling.additiveEqn) {
    output += evalExpNoFloor(scaling.additiveEqn, variables);
  }

  if (scaling.scalesWithRoomEffectiveness) {
    output *= 1 + (readVar(variables, 'roomEffectiveness') ?? 0) / 100;
  }

  if (ignoreFloor) {
    // Caller opted out: leave the result untouched so the derived percentage
    // (or other post-eval math) doesn't lose precision to a floor (issue
    // #10808).
  } else if (output > 10) {
    output = Math.floor(output);
  } else if (output < -10) {
    output = Math.ceil(output);
  } else {
    // Bump precision to 4 for sub-1% values so 0.005 / 0.008 don't round up to
    // 0.01 under toFixed(2) (IEEE 754 representation). This only affects display
    // since combat math rarely produces |output| < 0.01.
    const decimalPlaces = Math.abs(output) < 0.01 ? 4 : 2;
    output = parseFloat(output.toFixed(decimalPlaces));
    if (output % 1 === 0) {
      output = Math.floor(output);
    }
  }

  if (preMaxTransform) {
    output = preMaxTransform(output);
  }

  if (scaling.multiplier) {
    output *= evaluateScalingMultiplier(scaling.multiplier, variables, stanceLength);
  }

  if (!ignoreMax && scaling.max) {
    const max = evaluateScaling(
      scaling.max,
      variables,
      stanceLength,
      undefined,
      false,
      ignoreFloor === 'combatAmount' ? ignoreFloor : undefined,
    );

    if (max < 0) {
      output = Math.max(output, max);
    } else {
      output = Math.min(output, max);
    }
  }

  if (scaling.divideByStanceLength) {
    output /= stanceLength;
    if (ignoreFloor !== 'combatAmount') output = Math.floor(output);
  }
  if (scaling.multiplyByStanceLength) {
    output *= stanceLength;
    if (ignoreFloor !== 'combatAmount') output = Math.floor(output);
  }
  if (scaling.roundToInteger && ignoreFloor !== 'combatAmount') {
    output = Math.round(output);
  }

  return output;
};

export function evaluateScalingMultiplier(
  scaling: Scaling,
  variables: VariableScope,
  slots: number,
): number {
  if (
    scaling.value < 1 &&
    scaling.value > 0 &&
    scaling.stat === undefined &&
    scaling.scaling !== undefined
  ) {
    const base = Math.floor(1 / scaling.value);
    const stacks = readVar(variables, scaling.scaling) ?? 0;

    let hits: number;

    if (scaling.increment !== undefined && scaling.increment > 0) {
      // Increasing threshold formula: each hit costs (base + increment * hitIndex)
      // Total stacks for N hits = N*base + increment*(N*(N-1)/2)
      // Solve quadratic: (increment/2)*N² + (base - increment/2)*N - stacks = 0
      const a = scaling.increment / 2;
      const b = base - scaling.increment / 2;
      const c = -stacks;

      const discriminant = b * b - 4 * a * c;
      if (discriminant < 0) {
        hits = 0;
      } else {
        hits = Math.floor((-b + Math.sqrt(discriminant)) / (2 * a));
      }
    } else {
      // Linear scaling: one hit per 'base' stacks
      hits = Math.floor(stacks / base);
    }

    if (scaling.additiveEqn) {
      hits += evalExpNoFloor(scaling.additiveEqn, variables);
    }

    if (scaling.max) {
      const max = evaluateScaling(scaling.max, variables, slots);
      hits = Math.min(hits, max);
    }

    return hits;
  }

  return evaluateScaling(scaling, variables, slots, (num) => Math.ceil(num));
}

// Evaluates a map of state expressions (each a Scaling) against the current
// effect context, so an applying effect can seed a buff's internal state from
// values only available at application time (e.g. absorbed damage). Returns
// undefined when no initial state is provided.
export const evaluateInitialState = (
  initialState: Record<string, Scaling> | undefined,
  variables: VariableScope,
  stanceLength: number,
): Record<string, number> | undefined => {
  if (!initialState) {
    return undefined;
  }
  const result: Record<string, number> = {};
  for (const key in initialState) {
    result[key] = evaluateScaling(initialState[key], variables, stanceLength);
  }
  return result;
};

/** Convert or correct defensive power inputs without changing health percentages or flat amounts. */
export const getDefensiveScalingVariables = (variables: VariableScope): VariableScope => {
  const multiplier =
    (readVar(variables, 'vitalityMultiplier') || 1) *
    (readVar(variables, 'defensivePowerMultiplier') || 1);
  if (multiplier === 1) return variables;
  return {
    get: (name: string): number | undefined => {
      const value = readVar(variables, name);
      return value !== undefined && (name === 'power' || name === 'artefactpower')
        ? value * multiplier
        : value;
    },
    getObject: (name: string): VariableScope | undefined => readVarObject(variables, name),
  };
};

// Combat damage keeps fractional base power until its damage modifiers resolve.
export const evaluateDamageScaling = (
  scaling: Scaling,
  variables: VariableScope,
  stanceLength: number,
): number => evaluateScaling(scaling, variables, stanceLength, undefined, false, 'combatAmount');

export const evaluateDefensiveScaling = (
  scaling: Scaling,
  variables: VariableScope,
  stanceLength: number,
): number => {
  // Flat amounts are authored in shared health units via getFlatHealth.
  // Power is converted for players and partially rolled back for enemies.
  return evaluateScaling(
    scaling,
    getDefensiveScalingVariables(variables),
    stanceLength,
    undefined,
    false,
    'combatAmount',
  );
};
