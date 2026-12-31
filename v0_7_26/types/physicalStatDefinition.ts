import type { ForgedStatDefinition } from './forgeThreshold';
import type { PhysicalStatEffect, PhysicalStatScaling } from './stat';

/** One physical stat's contribution, measured from the shared baseline of 10 points. */
export interface PhysicalStatContribution extends Omit<PhysicalStatScaling, 'steps'> {
  /** Percent of this contribution's base, or a direct addition to its percentage. */
  percentPerPoint: number;
  /** Optional reference amount for a percent step that contributes no baseline of its own. */
  scalingBase?: number;
}

export interface PhysicalStatDefinition {
  scaling: Partial<Record<PhysicalStatEffect, PhysicalStatContribution>>;
  forging: ForgedStatDefinition;
}
