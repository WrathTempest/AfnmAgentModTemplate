import { Scaling } from '../types/stat';
import { VariableScope } from './variableScope';
import { evaluateScalingMultiplier } from './evaluateScaling';

// Hit counts share the same stepped scaling rules as amount multipliers.
export const calculateHits = (scaling: Scaling, variables: VariableScope, slots: number): number =>
  evaluateScalingMultiplier(scaling, variables, slots);
