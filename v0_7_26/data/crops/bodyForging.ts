import { Crop } from '../../types/herbField';
import { flaringYangBud } from '../items/material/flaringYangBud';
import { lesserShuiBlossom } from '../items/material/shuiBlossom';
import { lesserYuheHerb } from '../items/material/yuheHerb';
import { lacquerRoot } from '../items/treasure/crop';
import { vita, aurum } from './soilConditions';

export const lesserYuheHerbCrop: Crop = {
  item: lesserYuheHerb.name,
  yield: 5,
  growthDays: 70,
  cost: vita.name,
  change: aurum.name,
};

export const lesserShuiBlossomCrop: Crop = {
  item: lesserShuiBlossom.name,
  yield: 5,
  growthDays: 70,
  cost: vita.name,
  change: aurum.name,
};

export const flaringYangBudCrop: Crop = {
  item: flaringYangBud.name,
  yield: 5,
  growthDays: 70,
  cost: vita.name,
  change: aurum.name,
};

export const lacquerRootCrop: Crop = {
  item: lacquerRoot.name,
  yield: 1,
  growthDays: 70,
  change: vita.name,
};

export const bodyForgingCrops = [
  lacquerRootCrop,
  lesserShuiBlossomCrop,
  lesserYuheHerbCrop,
  flaringYangBudCrop,
];
