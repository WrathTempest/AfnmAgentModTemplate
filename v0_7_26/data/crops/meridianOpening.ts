import { Crop } from '../../types/herbField';
import { yuheHerb } from '../items/material/yuheHerb';
import { aurum, condensedVita, vita } from './soilConditions';
import { pearlRose } from '../items/treasure/crop';
import { lesserSpiritGrass } from '../items/material/spiritGrass';
import { lesserFlashBloom } from '../items/material/flashBloom';
import { shuiBlossom } from '../items/material/shuiBlossom';
import { fruitsI } from '../items/fruit/fruits';

export const yuheHerbCrop: Crop = {
  item: yuheHerb.name,
  yield: 5,
  growthDays: 90,
  cost: condensedVita.name,
  change: aurum.name,
};

export const shuiBlossomCrop: Crop = {
  item: shuiBlossom.name,
  yield: 5,
  growthDays: 90,
  cost: vita.name,
  change: condensedVita.name,
};

export const pearlRoseCrop: Crop = {
  item: pearlRose.name,
  yield: 1,
  growthDays: 80,
  cost: aurum.name,
  change: condensedVita.name,
};

export const lesserFlashBloomCrop: Crop = {
  item: lesserFlashBloom.name,
  yield: 1,
  growthDays: 90,
  cost: aurum.name,
  change: condensedVita.name,
};

export const spiritGrassIICrop: Crop = {
  item: lesserSpiritGrass.name,
  yield: 10,
  growthDays: 90,
  change: vita.name,
};

const fruitCrops: Crop[] = fruitsI.map((e) => ({
  item: e.name,
  yield: 2,
  growthDays: 150,
  cost: vita.name,
  change: aurum.name,
}));

export const meridianOpeningCrops = [
  spiritGrassIICrop,
  shuiBlossomCrop,
  yuheHerbCrop,
  ...fruitCrops,
  lesserFlashBloomCrop,
  pearlRoseCrop,
];
