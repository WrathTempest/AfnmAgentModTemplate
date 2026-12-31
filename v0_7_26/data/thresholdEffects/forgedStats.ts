import type { PhysicalStatistic } from '../../types/stat';
import type { ForgedStatDefinition } from '../../types/forgeThreshold';
import { physicalStatDefinitions } from '../physicalStats';

/** Live view retained for mods that edit forging through gameData.forgedStats. */
export const forgedStats: Record<PhysicalStatistic, ForgedStatDefinition> = {
  get eyes() {
    return physicalStatDefinitions.eyes.forging;
  },
  set eyes(value) {
    physicalStatDefinitions.eyes.forging = value;
  },
  get meridians() {
    return physicalStatDefinitions.meridians.forging;
  },
  set meridians(value) {
    physicalStatDefinitions.meridians.forging = value;
  },
  get dantian() {
    return physicalStatDefinitions.dantian.forging;
  },
  set dantian(value) {
    physicalStatDefinitions.dantian.forging = value;
  },
  get muscles() {
    return physicalStatDefinitions.muscles.forging;
  },
  set muscles(value) {
    physicalStatDefinitions.muscles.forging = value;
  },
  get digestion() {
    return physicalStatDefinitions.digestion.forging;
  },
  set digestion(value) {
    physicalStatDefinitions.digestion.forging = value;
  },
  get flesh() {
    return physicalStatDefinitions.flesh.forging;
  },
  set flesh(value) {
    physicalStatDefinitions.flesh.forging = value;
  },
};
