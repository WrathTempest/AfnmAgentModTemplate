import { boneCanopy } from './boneCanopy';
import { lumenHollow } from './lumenHollow';
import { resonancePillars } from './resonancePillars';
import { theBreach } from './theBreach';
import { theJadeTrunkWoods } from './theJadeTrunkWoods';

export const jadeForestLf = [
  theJadeTrunkWoods,
  boneCanopy,
  ...resonancePillars,
  lumenHollow,
  theBreach,
];
