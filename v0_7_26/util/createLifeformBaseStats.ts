import { Realm, PhysicalStatistic } from '../types';
import { getExpectedPhysicalStat } from './entityUtils';

export const createLifeformBaseStats = (realm: Realm): Record<PhysicalStatistic, number> => {
  const baseStats: Record<PhysicalStatistic, number> = {
    eyes: getExpectedPhysicalStat(realm),
    meridians: getExpectedPhysicalStat(realm),
    dantian: getExpectedPhysicalStat(realm),
    muscles: getExpectedPhysicalStat(realm),
    digestion: getExpectedPhysicalStat(realm),
    flesh: getExpectedPhysicalStat(realm),
  };
  return baseStats;
};
