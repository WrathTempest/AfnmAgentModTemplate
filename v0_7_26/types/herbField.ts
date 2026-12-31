import type { Translatable } from './translatable';

export interface SoilCondition {
  name: string;
  displayName?: Translatable;
  icon: string;
  soilZ: number;
}

export interface Crop {
  item: string;
  yield: number;
  growthDays: number;

  cost?: string;
  change: string;
  condition?: string;
}

export type DeviceEffectType = 'harvester' | 'growthBoost' | 'yieldBoost' | 'universalSoil';

export interface DeviceEffect {
  type: DeviceEffectType;
  // For harvester: how many days between harvests
  harvestInterval?: number;
  // For growth/yield boost: percentage boost (e.g., 0.25 for 25%)
  boostAmount?: number;
  // For universal soil: which soil conditions to provide
  soilConditions?: string[];
}

// Device properties - separate from the item data
// Items are defined in treasure/gardenDevices.ts
export interface DeviceProperties {
  effects: DeviceEffect[];
}
