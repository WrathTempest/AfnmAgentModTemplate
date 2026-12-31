import { bodyForgingBreakthrough } from './bodyForging';
import { bodyForgingBrain } from './bodyForgingBrain';
import { bodyForgingPill } from './bodyForgingPill';
import { bottleneckBreakthroughPills } from './bottleneck';
import { coreDemonPill } from './coreDemonPill';
import { meridianOpening } from './meridianOpening';
import { pillarCreationBreakthrough } from './pillarCreation';
import { qiCondensation } from './qiCondensation';

export const breakthroughs = [
  ...bodyForgingBrain,
  ...bodyForgingPill,
  ...bodyForgingBreakthrough,
  ...meridianOpening,
  ...pillarCreationBreakthrough,
  ...bottleneckBreakthroughPills,
  ...qiCondensation,
  coreDemonPill,
];
