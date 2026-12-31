import { TechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { TechniqueCrystalItem } from '../../../types/item';
import { tr } from '../../../util/translation';

import celestial from '../../../assets/item/technique/crystal.png';
import fist from '../../../assets/item/technique/fistCrystal.png';
import blossom from '../../../assets/item/technique/blossomCrystal.png';
import blood from '../../../assets/item/technique/bloodCrystal.png';
import cloud from '../../../assets/item/technique/cloudCrystal.png';
import weapon from '../../../assets/item/technique/weaponCrystal.png';
import chromatic from '../../../assets/item/technique/chromaticCrystal.png';
import shadow from '../../../assets/item/technique/shadowCrystal.png';
import delve from '../../../assets/item/technique/delveCrystal.png';

import { techniques } from '../../techniques/techniques';
import { Realm, realms, realmToTier } from '../../../types';
import { mysticalRegion4 } from '../../techniques/dual/4/mysticalRegion/mysticalRegion';
import { mysticalRegion5 } from '../../techniques/dual/5/mysticalRegion/mysticalRegion5';
import { crystalDelveTechniques } from '../../techniques/none/delve/delveTechniques';
import { mysticalRegion6 } from '../../techniques/dual/6/mysticalRegion/mysticalRegion6';
import { shadow5 } from '../../techniques/none/shadow/5/shadow5';

const crystalImage: Omit<{ [key in TechniqueElement]: string }, 'none'> = {
  weapon,
  blood,
  fist,
  celestial,
  cloud,
  blossom,
};

const produceCrystal = (realm: Realm, element: TechniqueElement): TechniqueCrystalItem => ({
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal ${realmToTier[realm]} (${elementToName[element]})`,
  crystalCategory: tr(elementToName[element]),
  displayName: tr(`Technique Crystal ${realmToTier[realm]} (${elementToName[element]})`),
  description: tr(
    `The crystal of an unformed ${elementToName[element]} technique. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  ),
  techniques: techniques
    .filter(
      (t) =>
        t.realm === realm && t.type === element && !Array.isArray(t.type) && !t.disableCrystalDrop,
    )
    .map((e) => e.name),
  fallbackTechniques: techniques
    .filter(
      (t) =>
        t.realm &&
        realms.indexOf(t.realm) < realms.indexOf(realm) &&
        t.type === element &&
        !Array.isArray(t.type) &&
        !t.disableCrystalDrop,
    )
    .map((e) => e.name),
  icon: crystalImage[element],
  stacks: 1,
  rarity: 'mundane',
  realm: realm,
  valueTier: 0.75,
});

type CrystalMap = Omit<Record<TechniqueElement, TechniqueCrystalItem>, 'none'>;
export const crystalsIMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('bodyForging', element);
    return map;
  }, {} as CrystalMap);
export const crystalsI = Object.values(crystalsIMap);

export const crystalsIIMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('meridianOpening', element);
    return map;
  }, {} as CrystalMap);
export const crystalsII = Object.values(crystalsIIMap);

export const crystalsIIIMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('qiCondensation', element);
    return map;
  }, {} as CrystalMap);
export const crystalsIII = Object.values(crystalsIIIMap);

export const crystalsIVMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('coreFormation', element);
    return map;
  }, {} as CrystalMap);
export const crystalsIV = Object.values(crystalsIVMap);

export const crystalsVMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('pillarCreation', element);
    return map;
  }, {} as CrystalMap);
export const crystalsV = Object.values(crystalsVMap);

export const crystalsVIMap: CrystalMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceCrystal('lifeFlourishing', element);
    return map;
  }, {} as CrystalMap);
export const crystalsVI = Object.values(crystalsVIMap);

export const chromaticCrystalIV: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal IV (Chromatic)`,
  crystalCategory: tr('Chromatic'),
  description: `The crystal of an unformed technique of unknown type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: mysticalRegion4.map((e) => e.name),
  fallbackTechniques: [],
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 0.75,
};

export const chromaticCrystalV: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal V (Chromatic)`,
  crystalCategory: tr('Chromatic'),
  description: `The crystal of an unformed technique of unknown type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: mysticalRegion5.map((e) => e.name),
  fallbackTechniques: mysticalRegion4.map((e) => e.name),
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 0.75,
};

export const chromaticCrystalVI: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal VI (Chromatic)`,
  crystalCategory: tr('Chromatic'),
  description: `The crystal of an unformed technique of unknown type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: mysticalRegion6.map((e) => e.name),
  fallbackTechniques: [...mysticalRegion4, ...mysticalRegion5].map((e) => e.name),
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.75,
};

export const shadowCrystalV: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal V (Shadow)`,
  crystalCategory: tr('Shadow', {}, 'noneType'),
  description: `The crystal of an unformed technique of a dark and shadowy type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: techniques
    .filter(
      (t) =>
        t.realm === 'pillarCreation' &&
        t.type === 'none' &&
        t.noneType === 'Shadow' &&
        !Array.isArray(t.type) &&
        !t.disableCrystalDrop,
    )
    .map((e) => e.name),
  fallbackTechniques: [],
  icon: shadow,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 0.75,
};

export const shadowCrystalVI: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal VI (Shadow)`,
  crystalCategory: tr('Shadow', {}, 'noneType'),
  description: `The crystal of an unformed technique of a dark and shadowy type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: techniques
    .filter(
      (t) =>
        t.realm === 'lifeFlourishing' &&
        t.type === 'none' &&
        t.noneType === 'Shadow' &&
        !Array.isArray(t.type) &&
        !t.disableCrystalDrop,
    )
    .map((e) => e.name),
  fallbackTechniques: shadow5.map((e) => e.name),
  icon: shadow,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.75,
};

export const delveCrystalVI: TechniqueCrystalItem = {
  subKind: 'crystal',
  kind: 'technique',
  name: `Technique Crystal VI (Delve)`,
  crystalCategory: tr('Delve'),
  description: `The crystal of an unformed technique of a mysterious type. Focus on it to unveil the technique locked within, or convert to Enhancement Dust.`,
  techniques: crystalDelveTechniques
    .filter((t) => t.realm === 'lifeFlourishing')
    .map((e) => e.name),
  fallbackTechniques: [],
  icon: delve,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.75,
};

export const crystalsMap: Record<Realm, CrystalMap | undefined> = {
  bodyForging: crystalsIMap,
  meridianOpening: crystalsIIMap,
  qiCondensation: crystalsIIIMap,
  coreFormation: crystalsIVMap,
  mundane: undefined,
  pillarCreation: crystalsVMap,
  lifeFlourishing: crystalsVIMap,
  worldShaping: undefined,
  innerGenesis: undefined,
  soulAscension: undefined,
};

export const chromaticCrystalsMap: Record<Realm, TechniqueCrystalItem | undefined> = {
  bodyForging: undefined,
  meridianOpening: undefined,
  qiCondensation: undefined,
  coreFormation: chromaticCrystalIV,
  mundane: undefined,
  pillarCreation: chromaticCrystalV,
  lifeFlourishing: chromaticCrystalVI,
  worldShaping: undefined,
  innerGenesis: undefined,
  soulAscension: undefined,
};

export const crystals = [
  ...crystalsI,
  ...crystalsII,
  ...crystalsIII,
  ...crystalsIV,
  ...crystalsV,
  ...crystalsVI,
  chromaticCrystalIV,
  chromaticCrystalV,
  chromaticCrystalVI,
  shadowCrystalV,
  shadowCrystalVI,
  delveCrystalVI,
];
