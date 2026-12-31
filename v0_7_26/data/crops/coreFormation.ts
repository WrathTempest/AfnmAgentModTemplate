import { Crop } from '../../types/herbField';
import { fruitsIV } from '../items/fruit/fruits';
import { arcaneLilly } from '../items/material/arcaneLilly';
import { celestialBlossom } from '../items/material/celestialBlossom';
import { crimsonDewFlower } from '../items/material/crimsonDewFlower';
import { dreamtideGrass } from '../items/material/dreamtideGrass';
import { etherealHerb } from '../items/material/etherealHerb';
import { moonlightPetal } from '../items/material/moonlightPetal';
import { nebulaFern } from '../items/material/nebulaFern';
import { soulvine } from '../items/material/soulvine';
import { spiritFlameGrass } from '../items/material/spiritFlameGrass';
import { starryOrchid } from '../items/material/starryOrchid';
import { voidLotus } from '../items/material/voidLotus';
import { arcana, aurum, condensedVita, etherite, vita } from './soilConditions';

const celestialBlossomCrop: Crop = {
  item: celestialBlossom.name,
  yield: 6,
  growthDays: 200,
  cost: vita.name,
  change: condensedVita.name,
};

const voidLotusCrop: Crop = {
  item: voidLotus.name,
  yield: 3,
  growthDays: 200,
  cost: aurum.name,
  change: vita.name,
};

const etherealHerbCrop: Crop = {
  item: etherealHerb.name,
  yield: 8,
  growthDays: 200,
  cost: condensedVita.name,
  change: etherite.name,
};

const spiritFlameGrassCrop: Crop = {
  item: spiritFlameGrass.name,
  yield: 5,
  growthDays: 200,
  change: aurum.name,
};

const starryOrchidCrop: Crop = {
  item: starryOrchid.name,
  yield: 4,
  growthDays: 200,
  cost: aurum.name,
  change: condensedVita.name,
};

const fruitCrops: Crop[] = fruitsIV.map((e) => ({
  item: e.name,
  yield: 2,
  growthDays: 240,
  cost: etherite.name,
  change: arcana.name,
}));

const moonlightPetalCrop: Crop = {
  item: moonlightPetal.name,
  yield: 6,
  growthDays: 200,
  cost: aurum.name,
  change: condensedVita.name,
};

const nebulaFernCrop: Crop = {
  item: nebulaFern.name,
  yield: 4,
  growthDays: 200,
  cost: arcana.name,
  change: condensedVita.name,
};

const soulvineCrop: Crop = {
  item: soulvine.name,
  yield: 5,
  growthDays: 200,
  cost: vita.name,
  change: aurum.name,
};

const crimsonDewFlowerCrop: Crop = {
  item: crimsonDewFlower.name,
  yield: 2,
  growthDays: 200,
  cost: etherite.name,
  change: aurum.name,
};

const dreamtideGrassCrop: Crop = {
  item: dreamtideGrass.name,
  yield: 4,
  growthDays: 200,
  cost: aurum.name,
  change: etherite.name,
};

const arcaneLillyCrop: Crop = {
  item: arcaneLilly.name,
  yield: 1,
  growthDays: 200,
  cost: arcana.name,
  change: aurum.name,
};

export const coreFormationCrops: Crop[] = [
  spiritFlameGrassCrop,
  celestialBlossomCrop,
  soulvineCrop,
  etherealHerbCrop,
  voidLotusCrop,
  starryOrchidCrop,
  moonlightPetalCrop,
  dreamtideGrassCrop,
  crimsonDewFlowerCrop,
  ...fruitCrops,
  nebulaFernCrop,
  arcaneLillyCrop,
];
