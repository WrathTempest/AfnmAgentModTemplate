import { arcanaProducer } from './arcanaProducer';
import { aurumProducer } from './aurumProducer';
import { imperfectAurumLantern } from './imperfectAurumLantern';
import { dualInfuserDevicess } from './dualInfuser';
import { growthTotemDevices } from './growthTotem';
import { lostEraTotemDevices } from './lostEraTotem';
import { qiInfuserDevices } from './qiInfuser';
import { speedHarvesterss } from './speedHarvester';
import { spiritHarvesters } from './spiritHarvester';
import { vitaGrowthTotemDevices } from './vitaGrowthTotem';
import { yieldHarvesterss } from './yieldHarvester';

export const devices = [
  ...Object.values(growthTotemDevices),
  ...Object.values(vitaGrowthTotemDevices),
  ...Object.values(qiInfuserDevices),
  ...Object.values(spiritHarvesters),
  ...Object.values(lostEraTotemDevices),
  aurumProducer,
  imperfectAurumLantern,
  arcanaProducer,
  ...yieldHarvesterss,
  ...speedHarvesterss,
  ...dualInfuserDevicess,
];
