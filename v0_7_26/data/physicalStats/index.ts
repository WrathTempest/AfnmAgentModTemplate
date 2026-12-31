import type { PhysicalStatDefinition } from '../../types/physicalStatDefinition';
import type { PhysicalStatistic } from '../../types/stat';
import { eyes } from './eyes';
import { meridians } from './meridians';
import { dantian } from './dantian';
import { muscles } from './muscles';
import { insight } from './insight';
import { flesh } from './flesh';

export const physicalStatDefinitions: Record<PhysicalStatistic, PhysicalStatDefinition> = {
  eyes,
  meridians,
  dantian,
  muscles,
  digestion: insight,
  flesh,
};
