import { physicalStatDefinitions } from '../data/physicalStats';
import type { ModAPI } from '../types/mod';

export const addAwakening: ModAPI['actions']['addAwakening'] = (stat, path) => {
  physicalStatDefinitions[stat].forging.paths[path.name] = path;
};

export const overrideForging: ModAPI['actions']['overrideForging'] = (stat, overrides) => {
  Object.assign(physicalStatDefinitions[stat].forging, overrides);
};
