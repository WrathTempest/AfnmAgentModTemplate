import { Crop } from '../../types/herbField';
import { earthFruitVI, skyFruitVI } from '../items/fruit/fruits';
import { deeppressThorn } from '../items/material/deeppressThorn';
import { firmamentSeed } from '../items/material/firmamentSeed';
import { latticeRoot } from '../items/material/latticeRoot';
import { marrowVine } from '../items/material/marrowVine';
import { millstoneHerb } from '../items/material/millstoneHerb';
import { nightmantleFiber } from '../items/material/nightmantleFiber';
import { skybornePearl } from '../items/material/skybornePearl';
import { livingSpiritGrass } from '../items/material/spiritGrass';
import { starfireOrchid } from '../items/material/starfireOrchid';
import { undyingHeartbloom } from '../items/material/undyingHeartbloom';
import { veinweaveFlax } from '../items/material/veinweaveFlax';
import { aurum, blazing, condensedVita, frozen, growing } from './soilConditions';

// Staple — no cost, converts any soil to Flourishing
export const livingSpiritGrassCrop: Crop = {
  item: livingSpiritGrass.name,
  yield: 12,
  growthDays: 400,
  change: condensedVita.name,
};

// Dust path catalyst — Flourishing → Radiant
export const millstoneHerbCrop: Crop = {
  item: millstoneHerb.name,
  yield: 5,
  growthDays: 420,
  cost: condensedVita.name,
  change: growing.name,
};

// Crystal path catalyst + realm elevation — Radiant → Fading
export const latticeRootCrop: Crop = {
  item: latticeRoot.name,
  yield: 4,
  growthDays: 440,
  cost: growing.name,
  change: frozen.name,
};

// Oil path catalyst — Fading → Latent
export const marrowVineCrop: Crop = {
  item: marrowVine.name,
  yield: 5,
  growthDays: 420,
  cost: frozen.name,
  change: aurum.name,
};

// Closes the main cycle — Latent → Flourishing
export const deeppressThornCrop: Crop = {
  item: deeppressThorn.name,
  yield: 4,
  growthDays: 440,
  cost: aurum.name,
  change: blazing.name,
};

// Equipment material (light armor / robes) — Flourishing → Radiant
export const veinweaveFlaxCrop: Crop = {
  item: veinweaveFlax.name,
  yield: 4,
  growthDays: 430,
  cost: condensedVita.name,
  change: frozen.name,
};

// Equipment material (heavy armor) — Fading → Latent
export const nightmantleFiberCrop: Crop = {
  item: nightmantleFiber.name,
  yield: 3,
  growthDays: 460,
  cost: growing.name,
  change: aurum.name,
};

// Offensive reagents and concoctions — Radiant → Fading
export const starfireOrchidCrop: Crop = {
  item: starfireOrchid.name,
  yield: 3,
  growthDays: 450,
  cost: condensedVita.name,
  change: growing.name,
};

// Bridge from Tier V + formation parts + realm elevation — Frozen → Flourishing
export const firmamentSeedCrop: Crop = {
  item: firmamentSeed.name,
  yield: 1,
  growthDays: 480,
  cost: frozen.name,
  change: blazing.name,
};

// Rare robe material — Latent → Latent (deliberate: keeps soil type)
export const undyingHeartbloomCrop: Crop = {
  item: undyingHeartbloom.name,
  yield: 1,
  growthDays: 470,
  cost: blazing.name,
  change: blazing.name,
};

// Rare talisman/artefact material — Fading → Fading (deliberate: keeps soil type)
export const skybornePearlCrop: Crop = {
  item: skybornePearl.name,
  yield: 1,
  growthDays: 500,
  cost: aurum.name,
  change: aurum.name,
};

// Affinity fruit (Blood, Blossom, Fist) — Flourishing → Radiant
export const earthFruitVICrop: Crop = {
  item: earthFruitVI.name,
  yield: 2,
  growthDays: 500,
  cost: blazing.name,
  change: condensedVita.name,
};

// Affinity fruit (Celestial, Cloud, Weapon) — Flourishing → Radiant
export const skyFruitVICrop: Crop = {
  item: skyFruitVI.name,
  yield: 2,
  growthDays: 500,
  cost: blazing.name,
  change: condensedVita.name,
};

export const lifeFlourishingCrops = [
  livingSpiritGrassCrop,
  millstoneHerbCrop,
  latticeRootCrop,
  marrowVineCrop,
  deeppressThornCrop,
  veinweaveFlaxCrop,
  nightmantleFiberCrop,
  starfireOrchidCrop,
  firmamentSeedCrop,
  undyingHeartbloomCrop,
  skybornePearlCrop,
  earthFruitVICrop,
  skyFruitVICrop,
];
