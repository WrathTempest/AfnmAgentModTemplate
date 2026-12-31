import { Crop } from '../../types';
import { fruitsVII } from '../items/fruit/fruits';
import { glisteningSpiritGrass } from '../items/material/spiritGrass';
import { auroraShiningBlossom } from '../items/material/worldShapingHerbs/auroraShiningBlossom';
import { barbedCineria } from '../items/material/worldShapingHerbs/barbedCineria';
import { bioluminescentGoldenLotus } from '../items/material/worldShapingHerbs/bioluminescentGoldenLotus';
import { bitterAshGinseng } from '../items/material/worldShapingHerbs/bitterAshGinseng';
import { blazingSilkSpore } from '../items/material/worldShapingHerbs/blazingSilkSpore';
import { burningYtherisBulb } from '../items/material/worldShapingHerbs/burningYtherisBulb';
import { butcherBulb } from '../items/material/worldShapingHerbs/butcherBulb';
import { caselisse } from '../items/material/worldShapingHerbs/caselisse';
import { creepingVaelune } from '../items/material/worldShapingHerbs/creepingVaelune';
import { crystallineWeaselVine } from '../items/material/worldShapingHerbs/crystallineWeaselVine';
import { dolmara } from '../items/material/worldShapingHerbs/dolmara';
import { dragonFig } from '../items/material/worldShapingHerbs/dragonFig';
import { feralEiralis } from '../items/material/worldShapingHerbs/feralEiralis';
import { fleshyThalvra } from '../items/material/worldShapingHerbs/fleshyThalvra';
import { forgottenCarpGrass } from '../items/material/worldShapingHerbs/forgottenCarpGrass';
import { forsakenLotus } from '../items/material/worldShapingHerbs/forsakenLotus';
import { fracturedFengOrchid } from '../items/material/worldShapingHerbs/fracturedFengOrchid';
import { frostNettle } from '../items/material/worldShapingHerbs/frostNettle';
import { galveris } from '../items/material/worldShapingHerbs/galveris';
import { ghostFern } from '../items/material/worldShapingHerbs/ghostFern';
import { gnarledCrythia } from '../items/material/worldShapingHerbs/gnarledCrythia';
import { ivorySnowCap } from '../items/material/worldShapingHerbs/ivorySnowCap';
import { jadeWhisker } from '../items/material/worldShapingHerbs/jadeWhisker';
import { mossResin } from '../items/material/worldShapingHerbs/mossResin';
import { nethara } from '../items/material/worldShapingHerbs/nethara';
import { nineVeinedMandrake } from '../items/material/worldShapingHerbs/nineVeinedMandrake';
import { nullithWood } from '../items/material/worldShapingHerbs/nullithWood';
import { orphalisTubers } from '../items/material/worldShapingHerbs/orphalisTubers';
import { orvetth } from '../items/material/worldShapingHerbs/orvetth';
import { putridSoil } from '../items/material/worldShapingHerbs/putridSoil';
import { roreviaHusk } from '../items/material/worldShapingHerbs/roreviaHusk';
import { sacredKernel } from '../items/material/worldShapingHerbs/sacredKernel';
import { sappyVapelle } from '../items/material/worldShapingHerbs/sappyVapelle';
import { sevenRingedCap } from '../items/material/worldShapingHerbs/sevenRingedCap';
import { starCreeper } from '../items/material/worldShapingHerbs/starCreeper';
import { suppleEloria } from '../items/material/worldShapingHerbs/suppleEloria';
import { tavelleFungus } from '../items/material/worldShapingHerbs/tavelleFungus';
import { verdureThousandDayMoss } from '../items/material/worldShapingHerbs/verdureThousandDayMoss';
import { vesperelle } from '../items/material/worldShapingHerbs/vesperelle';
import { voidTruffle } from '../items/material/worldShapingHerbs/voidTruffle';
import { wanderersPod } from '../items/material/worldShapingHerbs/wanderersPod';
import { weatheredMonkroot } from '../items/material/worldShapingHerbs/weatheredMonkroot';
import { widowedBeggarsWart } from '../items/material/worldShapingHerbs/widowedBeggarsWart';
import { xanderRoot } from '../items/material/worldShapingHerbs/xanderRoot';
import {
  aurum,
  blazing,
  etherite,
  frozen,
  growing,
  rotting,
  spore,
  symbiotic,
} from './soilConditions';

//basic grass - produce growing
export const glisteningSpiritGrassCrop: Crop = {
  item: glisteningSpiritGrass.name,
  yield: 14,
  growthDays: 450,
  change: growing.name,
};

//basic symbiotic starter
export const putridSoilCrop: Crop = {
  item: putridSoil.name,
  yield: 1,
  growthDays: 300,
  change: symbiotic.name,
};

//basic pill herb (recuperation/healing pill) - produce aurum
//basic pill herb (regen/pulse healing pill) - produce aurum
export const verdureThousandDayMossCrop: Crop = {
  item: verdureThousandDayMoss.name,
  yield: 9,
  growthDays: 1000,
  cost: growing.name,
  change: aurum.name,
};

export const auroraShiningBlossomCrop: Crop = {
  item: auroraShiningBlossom.name,
  yield: 6,
  growthDays: 275,
  cost: growing.name,
  change: aurum.name,
};

//basic pill herb (barrier/ironskin pill) - produce freezing
export const gnarledCrythiaCrop: Crop = {
  item: gnarledCrythia.name,
  yield: 10,
  growthDays: 320,
  cost: aurum.name,
  change: frozen.name,
};

//basic pill herb (copper/fury pill) - produce blazing
export const barbedCineriaCrop: Crop = {
  item: barbedCineria.name,
  yield: 10,
  growthDays: 470,
  cost: aurum.name,
  change: blazing.name,
};

//6x concoction herbs
export const caselisseCrop: Crop = {
  item: caselisse.name,
  yield: 6,
  growthDays: 335,
  cost: aurum.name,
  change: rotting.name,
};

export const vesperelleCrop: Crop = {
  item: vesperelle.name,
  yield: 5,
  growthDays: 305,
  cost: aurum.name,
  change: spore.name,
};

export const orvetthCrop: Crop = {
  item: orvetth.name,
  yield: 7,
  growthDays: 395,
  cost: blazing.name,
  change: frozen.name,
};

export const fleshyThalvraCrop: Crop = {
  item: fleshyThalvra.name,
  yield: 5,
  growthDays: 430,
  cost: spore.name,
  change: growing.name,
};

export const creepingVaeluneCrop: Crop = {
  item: creepingVaelune.name,
  yield: 9,
  growthDays: 415,
  cost: symbiotic.name,
  change: symbiotic.name,
};

//6x reagent herbs
export const dolmaraCrop: Crop = {
  item: dolmara.name,
  yield: 3,
  growthDays: 185,
  cost: growing.name,
  change: aurum.name,
};

export const suppleEloriaCrop: Crop = {
  item: suppleEloria.name,
  yield: 8,
  growthDays: 330,
  cost: rotting.name,
  change: blazing.name,
};

export const netharaCrop: Crop = {
  item: nethara.name,
  yield: 6,
  growthDays: 400,
  cost: growing.name,
  change: spore.name,
};

export const feralEiralisCrop: Crop = {
  item: feralEiralis.name,
  yield: 10,
  growthDays: 515,
  cost: aurum.name,
  change: frozen.name,
};

export const orphalisTubersCrop: Crop = {
  item: orphalisTubers.name,
  yield: 3,
  growthDays: 310,
  cost: rotting.name,
  change: growing.name,
};

export const roreviaHuskCrop: Crop = {
  item: roreviaHusk.name,
  yield: 6,
  growthDays: 425,
  cost: blazing.name,
  change: aurum.name,
};

//elixir herb
export const nullithWoodCrop: Crop = {
  item: nullithWood.name,
  yield: 1,
  growthDays: 500,
  cost: spore.name,
  change: rotting.name,
};

//catalyst for equipment, herb
export const tavelleFungusCrop: Crop = {
  item: tavelleFungus.name,
  yield: 8,
  growthDays: 375,
  cost: growing.name,
  change: spore.name,
};

//catalyst for pills, herb
export const burningYtherisBulbCrop: Crop = {
  item: burningYtherisBulb.name,
  yield: 8,
  growthDays: 375,
  cost: growing.name,
  change: blazing.name,
};

//catalyst for mount, herb
export const galverisCrop: Crop = {
  item: galveris.name,
  yield: 8,
  growthDays: 375,
  cost: growing.name,
  change: rotting.name,
};

//catalyst for misc, herb
export const sappyVapelleCrop: Crop = {
  item: sappyVapelle.name,
  yield: 8,
  growthDays: 375,
  cost: growing.name,
  change: aurum.name,
};

//spirit fruit for all schools
const spiritHeartwoodCrops: Crop[] = fruitsVII.map((e) => ({
  item: e.name,
  yield: 2,
  growthDays: 550,
  cost: symbiotic.name,
  change: growing.name,
}));

//3x clothing herbs
export const ghostFernCrop: Crop = {
  item: ghostFern.name,
  yield: 5,
  growthDays: 440,
  cost: rotting.name,
  change: etherite.name,
};

export const voidTruffleCrop: Crop = {
  item: voidTruffle.name,
  yield: 7,
  growthDays: 385,
  cost: aurum.name,
  change: etherite.name,
};

export const dragonFigCrop: Crop = {
  item: dragonFig.name,
  yield: 3,
  growthDays: 500,
  cost: blazing.name,
  change: growing.name,
};

//3x armour herbs
export const sacredKernelCrop: Crop = {
  item: sacredKernel.name,
  yield: 4,
  growthDays: 490,
  cost: aurum.name,
  change: growing.name,
};

export const starCreeperCrop: Crop = {
  item: starCreeper.name,
  yield: 7,
  growthDays: 510,
  cost: growing.name,
  change: frozen.name,
};

export const jadeWhiskerCrop: Crop = {
  item: jadeWhisker.name,
  yield: 2,
  growthDays: 525,
  cost: symbiotic.name,
  change: symbiotic.name,
};

//3x talisman herbs
export const nineVeinedMandrakeCrop: Crop = {
  item: nineVeinedMandrake.name,
  yield: 6,
  growthDays: 395,
  cost: growing.name,
  change: rotting.name,
};

export const widowedBeggarsWartCrop: Crop = {
  item: widowedBeggarsWart.name,
  yield: 5,
  growthDays: 370,
  cost: rotting.name,
  change: spore.name,
};

export const sevenRingedCapCrop: Crop = {
  item: sevenRingedCap.name,
  yield: 3,
  growthDays: 710,
  cost: spore.name,
  change: rotting.name,
};

//3x artefact herbs
export const frostNettleCrop: Crop = {
  item: frostNettle.name,
  yield: 5,
  growthDays: 405,
  cost: growing.name,
  change: frozen.name,
};

export const forsakenLotusCrop: Crop = {
  item: forsakenLotus.name,
  yield: 11,
  growthDays: 370,
  cost: symbiotic.name,
  change: symbiotic.name,
};

export const wanderersPodCrop: Crop = {
  item: wanderersPod.name,
  yield: 4,
  growthDays: 365,
  cost: spore.name,
  change: aurum.name,
};

//3x mount herbs
export const fracturedFengOrchidCrop: Crop = {
  item: fracturedFengOrchid.name,
  yield: 9,
  growthDays: 400,
  cost: rotting.name,
  change: growing.name,
};

export const bitterAshGinsengCrop: Crop = {
  item: bitterAshGinseng.name,
  yield: 5,
  growthDays: 880,
  cost: growing.name,
  change: aurum.name,
};

export const butcherBulbCrop: Crop = {
  item: butcherBulb.name,
  yield: 6,
  growthDays: 510,
  cost: growing.name,
  change: blazing.name,
};

//3x cauldron herbs
export const weatheredMonkrootCrop: Crop = {
  item: weatheredMonkroot.name,
  yield: 7,
  growthDays: 485,
  cost: aurum.name,
  change: rotting.name,
};

export const mossResinCrop: Crop = {
  item: mossResin.name,
  yield: 5,
  growthDays: 425,
  cost: growing.name,
  change: rotting.name,
};

export const forgottenCarpGrassCrop: Crop = {
  item: forgottenCarpGrass.name,
  yield: 3,
  growthDays: 390,
  cost: rotting.name,
  change: frozen.name,
};

//3x misc crafting herbs
export const blazingSilkSporeCrop: Crop = {
  item: blazingSilkSpore.name,
  yield: 7,
  growthDays: 305,
  cost: blazing.name,
  change: spore.name,
};

export const ivorySnowCapCrop: Crop = {
  item: ivorySnowCap.name,
  yield: 5,
  growthDays: 380,
  cost: spore.name,
  change: frozen.name,
};

export const crystallineWeaselVineCrop: Crop = {
  item: crystallineWeaselVine.name,
  yield: 11,
  growthDays: 410,
  cost: symbiotic.name,
  change: symbiotic.name,
};

//2x treasure herbs
export const bioluminescentGoldenLotusCrop: Crop = {
  item: bioluminescentGoldenLotus.name,
  yield: 15,
  growthDays: 800,
  cost: aurum.name,
  change: growing.name,
};

export const xanderRootCrop: Crop = {
  item: xanderRoot.name,
  yield: 10,
  growthDays: 705,
  cost: symbiotic.name,
  change: symbiotic.name,
};

//Later \/
//herb needed for world expansion
//herb needed for world efficiency?

export const worldShapingCrops = [
  glisteningSpiritGrassCrop,
  putridSoilCrop,
  verdureThousandDayMossCrop,
  auroraShiningBlossomCrop,
  gnarledCrythiaCrop,
  barbedCineriaCrop,
  caselisseCrop,
  vesperelleCrop,
  orvetthCrop,
  fleshyThalvraCrop,
  creepingVaeluneCrop,
  dolmaraCrop,
  suppleEloriaCrop,
  netharaCrop,
  feralEiralisCrop,
  orphalisTubersCrop,
  roreviaHuskCrop,
  nullithWoodCrop,
  tavelleFungusCrop,
  burningYtherisBulbCrop,
  galverisCrop,
  sappyVapelleCrop,
  ghostFernCrop,
  voidTruffleCrop,
  dragonFigCrop,
  sacredKernelCrop,
  starCreeperCrop,
  jadeWhiskerCrop,
  nineVeinedMandrakeCrop,
  widowedBeggarsWartCrop,
  sevenRingedCapCrop,
  frostNettleCrop,
  forsakenLotusCrop,
  wanderersPodCrop,
  fracturedFengOrchidCrop,
  bitterAshGinsengCrop,
  butcherBulbCrop,
  weatheredMonkrootCrop,
  mossResinCrop,
  forgottenCarpGrassCrop,
  blazingSilkSporeCrop,
  ivorySnowCapCrop,
  crystallineWeaselVineCrop,
  bioluminescentGoldenLotusCrop,
  xanderRootCrop,
  ...spiritHeartwoodCrops,
];
