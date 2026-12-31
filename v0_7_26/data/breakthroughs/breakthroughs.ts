import type { Breakthrough, Realm } from '../../types';
import { bodyForgingBreakthroughs } from './bodyForging';
import { coreFormationBreakthroughs } from './coreFormation';
import { meridianOpeningBreakthroughs } from './meridianOpening';
import { mundaneBreakthroughs } from './mundane';
import { pillarCreationBreakthroughs } from './pillarCreation';
import { qiCondensationBreakthroughs } from './qiCondensation';
import { lifeFlourishingBreakthroughs } from './lifeFlourishing';

export const breakthroughMap: Record<Realm, Breakthrough[]> = {
  // Breakthrough tooltips import the player builders, which read this map.
  // Defer reading the definitions until their modules have finished initializing.
  get mundane() {
    return mundaneBreakthroughs;
  },
  get bodyForging() {
    return bodyForgingBreakthroughs;
  },
  get meridianOpening() {
    return meridianOpeningBreakthroughs;
  },
  get qiCondensation() {
    return qiCondensationBreakthroughs;
  },
  get coreFormation() {
    return coreFormationBreakthroughs;
  },
  get pillarCreation() {
    return pillarCreationBreakthroughs;
  },
  get lifeFlourishing() {
    return lifeFlourishingBreakthroughs;
  },
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};
