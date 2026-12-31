import { Crop } from '../../types/herbField';
import { aurum, condensedVita, etherite, vita } from './soilConditions';
import { greaterSpiritGrass } from '../items/material/spiritGrass';
import { flashBloom } from '../items/material/flashBloom';
import { fruitsIII } from '../items/fruit/fruits';
import { jiankangFlower } from '../items/material/jiankang';
import { trueflameOrchid } from '../items/material/trueflameOrchid';
import { brilliantLotus, infusedDirt } from '../items/treasure/crop';
import { qiteraFiber } from '../items/material/qiteraFiber';
import { etheriteEssence } from '../items/material/etheriteEssence';

const spiritGrassIIICrop: Crop = {
  item: greaterSpiritGrass.name,
  yield: 10,
  growthDays: 130,
  cost: vita.name,
  change: condensedVita.name,
};

const jiankangCrop: Crop = {
  item: jiankangFlower.name,
  yield: 5,
  growthDays: 130,
  cost: condensedVita.name,
  change: aurum.name,
};

const fruitCrops: Crop[] = fruitsIII.map((e) => ({
  item: e.name,
  yield: 2,
  growthDays: 180,
  cost: vita.name,
  change: aurum.name,
}));

const flashBloomCrop: Crop = {
  item: flashBloom.name,
  yield: 3,
  growthDays: 130,
  cost: aurum.name,
  change: etherite.name,
};

const trueflameOrchidCrop: Crop = {
  item: trueflameOrchid.name,
  yield: 4,
  growthDays: 130,
  cost: etherite.name,
  change: vita.name,
};

const infusedDirtCrop: Crop = {
  item: infusedDirt.name,
  yield: 1,
  growthDays: 130,
  change: vita.name,
};

const brilliantLotusCrop: Crop = {
  item: brilliantLotus.name,
  yield: 1,
  growthDays: 120,
  cost: aurum.name,
  change: etherite.name,
};

const qiteraFiberCrop: Crop = {
  item: qiteraFiber.name,
  yield: 4,
  growthDays: 130,
  cost: aurum.name,
  change: vita.name,
};

const etheriteEssenceCrop: Crop = {
  item: etheriteEssence.name,
  yield: 1,
  growthDays: 130,
  cost: etherite.name,
  change: condensedVita.name,
};

export const qiCondensationCrops = [
  infusedDirtCrop,
  spiritGrassIIICrop,
  ...fruitCrops,
  jiankangCrop,
  qiteraFiberCrop,
  flashBloomCrop,
  brilliantLotusCrop,
  trueflameOrchidCrop,
  etheriteEssenceCrop,
];
