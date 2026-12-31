import { Crop } from '../../types/herbField';
import { flag } from '../../util/flag';
import { earthFruitV, skyFruitV } from '../items/fruit/fruits';
import { aegisLeaf } from '../items/material/aegisLeaf';
import { bloomingBrilliance } from '../items/material/bloomingBrilliance';
import { divineFuryLotus } from '../items/material/divineFuryLotus';
import { fleshweavingSprout } from '../items/material/fleshweavingSprout';
import { primordialVoidSeed } from '../items/material/primordialVoidSeed';
import { spiritDewBud } from '../items/material/spiritDewBud';
import { infusedSpiritGrass } from '../items/material/spiritGrass';
import { stillnessThorn } from '../items/material/stillnessThorn';
import { ashenSunroot, cinderveilMoss, ninefoldPhoenixBloom } from '../items/material/taiKongHerbs';
import { verdantSpringFlax } from '../items/material/verdantSpringFlax';
import { whisperfrost } from '../items/material/whisperfrost';
import { witheringFiber } from '../items/material/witheringFiber';
import { yangInfusedSeeds } from '../items/misc/yangInfusedSeeds';
import { arcana, blazing, frozen, growing, rotting } from './soilConditions';

export const grass: Crop = {
  item: infusedSpiritGrass.name,
  yield: 10,
  growthDays: 300,
  change: growing.name,
};

export const spiritDewBudCrop: Crop = {
  item: spiritDewBud.name,
  yield: 5,
  growthDays: 300,
  cost: arcana.name,
  change: growing.name,
};

export const verdantSpringFlaxCrop: Crop = {
  item: verdantSpringFlax.name,
  yield: 5,
  growthDays: 300,
  cost: growing.name,
  change: blazing.name,
};

export const fleshweavingSproutCrop: Crop = {
  item: fleshweavingSprout.name,
  yield: 5,
  growthDays: 300,
  cost: growing.name,
  change: blazing.name,
};

export const bloomingBrillianceCrop: Crop = {
  item: bloomingBrilliance.name,
  yield: 5,
  growthDays: 300,
  cost: blazing.name,
  change: growing.name,
};

export const aegisLeafCrop: Crop = {
  item: aegisLeaf.name,
  yield: 3,
  growthDays: 300,
  cost: blazing.name,
  change: rotting.name,
};

export const divineFuryLotusCrop: Crop = {
  item: divineFuryLotus.name,
  yield: 3,
  growthDays: 300,
  cost: blazing.name,
  change: rotting.name,
};

export const stillnessThornCrop: Crop = {
  item: stillnessThorn.name,
  yield: 5,
  growthDays: 300,
  cost: blazing.name,
  change: arcana.name,
};

export const witheringFiberCrop: Crop = {
  item: witheringFiber.name,
  yield: 3,
  growthDays: 300,
  cost: rotting.name,
  change: frozen.name,
};

export const earthFruit: Crop = {
  item: earthFruitV.name,
  yield: 2,
  growthDays: 360,
  cost: rotting.name,
  change: frozen.name,
};

export const skyFruit: Crop = {
  item: skyFruitV.name,
  yield: 2,
  growthDays: 360,
  cost: rotting.name,
  change: frozen.name,
};

export const whisperfrostCrop: Crop = {
  item: whisperfrost.name,
  yield: 1,
  growthDays: 300,
  cost: frozen.name,
  change: blazing.name,
};

export const primordialVoidSeedCrop: Crop = {
  item: primordialVoidSeed.name,
  yield: 1,
  growthDays: 300,
  cost: frozen.name,
  change: growing.name,
};

export const ashenSunrootCrop: Crop = {
  item: ashenSunroot.name,
  yield: 5,
  growthDays: 400,
  cost: blazing.name,
  change: growing.name,
  condition: `${flag(yangInfusedSeeds.name)} != 0`,
};

export const ninefoldPhoenixBloomCrop: Crop = {
  item: ninefoldPhoenixBloom.name,
  yield: 5,
  growthDays: 450,
  cost: blazing.name,
  change: arcana.name,
  condition: `${flag(yangInfusedSeeds.name)} != 0`,
};

export const cinderveilMossCrop: Crop = {
  item: cinderveilMoss.name,
  yield: 5,
  growthDays: 350,
  cost: blazing.name,
  change: rotting.name,
  condition: `${flag(yangInfusedSeeds.name)} != 0`,
};

export const pillarCreationCrops = [
  grass,
  spiritDewBudCrop,
  verdantSpringFlaxCrop,
  fleshweavingSproutCrop,
  stillnessThornCrop,
  bloomingBrillianceCrop,
  aegisLeafCrop,
  divineFuryLotusCrop,
  earthFruit,
  skyFruit,
  witheringFiberCrop,
  primordialVoidSeedCrop,
  whisperfrostCrop,
  ashenSunrootCrop,
  ninefoldPhoenixBloomCrop,
  cinderveilMossCrop,
];
