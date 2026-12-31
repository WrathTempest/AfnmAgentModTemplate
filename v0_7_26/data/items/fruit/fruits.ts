import celestial from '../../../assets/item/fruit/celestialFruit.png';
import fist from '../../../assets/item/fruit/fistFruit.png';
import blossom from '../../../assets/item/fruit/blossomFruit.png';
import blood from '../../../assets/item/fruit/bloodFruit.png';
import cloud from '../../../assets/item/fruit/cloudFruit.png';
import weapon from '../../../assets/item/fruit/weaponFruit.png';

import celestial2 from '../../../assets/item/fruit/celestialBerry.png';
import fist2 from '../../../assets/item/fruit/fistBerry.png';
import blossom2 from '../../../assets/item/fruit/blossomBerry.png';
import blood2 from '../../../assets/item/fruit/bloodBerry.png';
import cloud2 from '../../../assets/item/fruit/cloudBerry.png';
import weapon2 from '../../../assets/item/fruit/weaponBerry.png';

import celestial3 from '../../../assets/item/fruit/celestialNectar.png';
import fist3 from '../../../assets/item/fruit/fistNectar.png';
import blossom3 from '../../../assets/item/fruit/blossomNectar.png';
import blood3 from '../../../assets/item/fruit/bloodNectar.png';
import cloud3 from '../../../assets/item/fruit/cloudNectar.png';
import weapon3 from '../../../assets/item/fruit/weaponNectar.png';

import celestial4 from '../../../assets/item/fruit/celestialAscendence.png';
import fist4 from '../../../assets/item/fruit/fistAscendence.png';
import blossom4 from '../../../assets/item/fruit/blossomAscendence.png';
import blood4 from '../../../assets/item/fruit/bloodAscendence.png';
import weapon4 from '../../../assets/item/fruit/weaponAscendence.png';
import cloud4 from '../../../assets/item/fruit/cloudAscendence.png';

import celestial5 from '../../../assets/item/fruit/spiritHeartWoodCelestial.png';
import fist5 from '../../../assets/item/fruit/spiritHeartWoodFist.png';
import blossom5 from '../../../assets/item/fruit/spiritHeartWoodBlossom.png';
import blood5 from '../../../assets/item/fruit/spiritHeartWoodBlood.png';
import weapon5 from '../../../assets/item/fruit/spiritHeartWoodWeapon.png';
import cloud5 from '../../../assets/item/fruit/spiritHeartWoodCloud.png';

import all2 from '../../../assets/item/fruit/allBerry.png';
import all3 from '../../../assets/item/fruit/allNectar.png';
import all4 from '../../../assets/item/fruit/trueSpiritHeartWood.png';

import earth3 from '../../../assets/item/fruit/earthNectar.png';
import sky3 from '../../../assets/item/fruit/skyNectar.png';

import { TechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { AffinityFruitItem } from '../../../types/item';
import { realmScaling } from '../../../types/realm';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { tr } from '../../../util/translation';

const fruitImage: Omit<Record<TechniqueElement, string>, 'none'> = {
  weapon,
  blood,
  fist,
  celestial,
  cloud,
  blossom,
};

const fruitImage2: Omit<Record<TechniqueElement, string>, 'none'> = {
  weapon: weapon2,
  blood: blood2,
  fist: fist2,
  celestial: celestial2,
  cloud: cloud2,
  blossom: blossom2,
};

export const fruitImage3: Omit<Record<TechniqueElement, string>, 'none'> = {
  weapon: weapon3,
  blood: blood3,
  fist: fist3,
  celestial: celestial3,
  cloud: cloud3,
  blossom: blossom3,
};

export const fruitImage4: Omit<Record<TechniqueElement, string>, 'none'> = {
  weapon: weapon4,
  blood: blood4,
  fist: fist4,
  celestial: celestial4,
  cloud: cloud4,
  blossom: blossom4,
};

export const fruitImages5: Omit<Record<TechniqueElement, string>, 'none'> = {
  weapon: weapon5,
  blood: blood5,
  fist: fist5,
  celestial: celestial5,
  cloud: cloud5,
  blossom: blossom5,
};

const amountI = Math.floor(1 * realmScaling['bodyForging']);
const maxI = 50;
export const fruitsI: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountI,
      },
      max: maxI,
      name: `Spirit Fruit (${elementToName[e]})`,
      displayName: tr(`Spirit Fruit (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountI, max: maxI },
      ),
      icon: fruitImage[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'bodyForging',
    };
  });

export const fruitIMap: Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'> = fruitsI.reduce(
  function (map, obj) {
    map[techniqueElements.find((e) => obj.amounts[e] !== undefined)!] = obj;
    return map;
  },
  {} as Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'>,
);

const amountIII = Math.floor(1 * realmScaling['qiCondensation']);
const maxIII = maxRealmAffinity['qiCondensation'];
export const fruitsIII: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountIII,
      },
      max: maxIII,
      name: `Spirit Berry (${elementToName[e]})`,
      displayName: tr(`Spirit Berry (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountIII, max: maxIII },
      ),
      icon: fruitImage2[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'qiCondensation',
    };
  });

export const fruitIIIMap: Omit<
  Record<TechniqueElement, AffinityFruitItem>,
  'none'
> = fruitsIII.reduce(
  function (map, obj) {
    map[techniqueElements.find((e) => obj.amounts[e] !== undefined)!] = obj;
    return map;
  },
  {} as Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'>,
);

const allAmountIII = Math.ceil(amountIII / 2);
export const allFruitIII: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: allAmountIII,
    blossom: allAmountIII,
    celestial: allAmountIII,
    cloud: allAmountIII,
    fist: allAmountIII,
    weapon: allAmountIII,
  },
  max: maxIII,
  name: 'All Berry',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>all</name> techniques by <num>{allAmountIII}</num>, up to a maximum of <num>{maxIII}</num>.',
    { allAmountIII: allAmountIII, maxIII: maxIII },
  ),
  icon: all2,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

const amountIV = Math.floor(1 * realmScaling['coreFormation']);
const maxIV = maxRealmAffinity['coreFormation'];
export const fruitsIV: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountIV,
      },
      max: maxIV,
      name: `Spirit Berry+ (${elementToName[e]})`,
      displayName: tr(`Spirit Berry+ (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountIV, max: maxIV },
      ),
      icon: fruitImage2[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'coreFormation',
    };
  });

export const fruitIVMap: Omit<
  Record<TechniqueElement, AffinityFruitItem>,
  'none'
> = fruitsIV.reduce(
  function (map, obj) {
    map[techniqueElements.find((e) => obj.amounts[e] !== undefined)!] = obj;
    return map;
  },
  {} as Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'>,
);

const allAmountIV = Math.ceil(amountIV / 2);
export const allFruitIV: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: allAmountIV,
    blossom: allAmountIV,
    celestial: allAmountIV,
    cloud: allAmountIV,
    fist: allAmountIV,
    weapon: allAmountIV,
  },
  max: maxIV,
  name: 'All Berry+',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>all</name> techniques by <num>{allAmountIV}</num>, up to a maximum of <num>{maxIV}</num>.',
    { allAmountIV: allAmountIV, maxIV: maxIV },
  ),
  icon: all2,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

const amountV = Math.floor(1 * realmScaling['pillarCreation']);
const maxV = maxRealmAffinity['pillarCreation'];
export const fruitsV: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountV,
      },
      max: maxV,
      name: `Spirit Nectar (${elementToName[e]})`,
      displayName: tr(`Spirit Nectar (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountV, max: maxV },
      ),
      icon: fruitImage3[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'pillarCreation',
    };
  });

export const earthFruitV: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: amountV,
    blossom: amountV,
    fist: amountV,
  },
  max: maxV,
  name: 'Spirit Earth Nectar',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>Blood</name>, <name>Blossom</name>, and <name>Fist</name> techniques by <num>{amountV}</num>, up to a maximum of <num>{maxV}</num>.',
    { amountV: amountV, maxV: maxV },
  ),
  icon: earth3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const skyFruitV: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    celestial: amountV,
    cloud: amountV,
    weapon: amountV,
  },
  max: maxV,
  name: 'Spirit Sky Nectar',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>Celestial</name>, <name>Cloud</name>, and <name>Weapon</name> techniques by <num>{amountV}</num>, up to a maximum of <num>{maxV}</num>.',
    { amountV: amountV, maxV: maxV },
  ),
  icon: sky3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const fruitVMap: Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'> = fruitsV.reduce(
  function (map, obj) {
    map[techniqueElements.find((e) => obj.amounts[e] !== undefined)!] = obj;
    return map;
  },
  {} as Omit<Record<TechniqueElement, AffinityFruitItem>, 'none'>,
);

const allAmountV = Math.ceil(amountV * 0.75);
export const allFruitV: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: allAmountV,
    blossom: allAmountV,
    celestial: allAmountV,
    cloud: allAmountV,
    fist: allAmountV,
    weapon: allAmountV,
  },
  max: maxV,
  name: 'True Spirit Nectar',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>all</name> techniques by <num>{allAmountV}</num>, up to a maximum of <num>{maxV}</num>.',
    { allAmountV: allAmountV, maxV: maxV },
  ),
  icon: all3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

const amountVI = Math.floor(1 * realmScaling['lifeFlourishing']);
const mixAmountVI = Math.ceil(amountVI * 0.75);
const allAmountVI = Math.ceil(amountVI * 0.6);
const maxVI = maxRealmAffinity['lifeFlourishing'];

// TODO: Replace placeholder icons with Life Flourishing-tier fruit art assets

export const fruitsVI: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountVI,
      },
      max: maxVI,
      name: `Spirit Ascendance (${elementToName[e]})`,
      displayName: tr(`Spirit Ascendance (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountVI, max: maxVI },
      ),
      icon: fruitImage4[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'lifeFlourishing',
    };
  });

export const allFruitVI: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: allAmountVI,
    blossom: allAmountVI,
    celestial: allAmountVI,
    cloud: allAmountVI,
    fist: allAmountVI,
    weapon: allAmountVI,
  },
  max: maxVI,
  name: 'True Spirit Ascendance',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>all</name> techniques by <num>{allAmountVI}</num>, up to a maximum of <num>{maxV}</num>.',
    { allAmountVI: allAmountVI, maxV: maxVI },
  ),
  icon: all3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const earthFruitVI: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: mixAmountVI,
    blossom: mixAmountVI,
    fist: mixAmountVI,
  },
  max: maxVI,
  name: 'Spirit Earth Ascendance',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>Blood</name>, <name>Blossom</name>, and <name>Fist</name> techniques by <num>{mixAmountVI}</num>, up to a maximum of <num>{maxVI}</num>.',
    { mixAmountVI: mixAmountVI, maxVI: maxVI },
  ),
  icon: earth3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const skyFruitVI: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    celestial: mixAmountVI,
    cloud: mixAmountVI,
    weapon: mixAmountVI,
  },
  max: maxVI,
  name: 'Spirit Sky Ascendance',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>Celestial</name>, <name>Cloud</name>, and <name>Weapon</name> techniques by <num>{mixAmountVI}</num>, up to a maximum of <num>{maxVI}</num>.',
    { mixAmountVI: mixAmountVI, maxVI: maxVI },
  ),
  icon: sky3,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

const amountVII = Math.floor(1 * realmScaling['worldShaping']);
const allAmountVII = Math.ceil(amountVII * 0.6);
const maxVII = maxRealmAffinity['worldShaping'];

export const fruitsVII: AffinityFruitItem[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e) => {
    return {
      kind: 'fruit',
      subKind: 'affinity',
      amounts: {
        [e]: amountVII,
      },
      max: maxVII,
      name: `Spirit Heartwood (${elementToName[e]})`,
      displayName: tr(`Spirit Heartwood (${elementToName[e]})`),
      description: tr(
        `A spirit fruit that increases the consumers affinity with <name>${elementToName[e]}</name> techniques by <num>{amount}</num>, up to a maximum of <num>{max}</num>.`,
        { amount: amountVII, max: maxVII },
      ),
      icon: fruitImages5[e],
      stacks: 1,
      rarity: 'empowered',
      realm: 'worldShaping',
    };
  });

export const allFruitVII: AffinityFruitItem = {
  kind: 'fruit',
  subKind: 'affinity',
  amounts: {
    blood: allAmountVII,
    blossom: allAmountVII,
    celestial: allAmountVII,
    cloud: allAmountVII,
    fist: allAmountVII,
    weapon: allAmountVII,
  },
  max: maxVII,
  name: 'True Spirit Heartwood',
  description: tr(
    'A spirit fruit that increases the consumers affinity with <name>all</name> techniques by <num>{allAmountVI}</num>, up to a maximum of <num>{maxV}</num>.',
    { allAmountVI: allAmountVII, maxV: maxVII },
  ),
  icon: all4,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'worldShaping',
};

export const fruits = [
  ...fruitsI,
  ...fruitsIII,
  allFruitIII,
  ...fruitsIV,
  allFruitIV,
  ...fruitsV,
  earthFruitV,
  skyFruitV,
  allFruitV,
  ...fruitsVI,
  allFruitVI,
  earthFruitVI,
  skyFruitVI,
  ...fruitsVII,
  allFruitVII,
];
