import { TechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { TechniqueShardItem } from '../../../types/item';
import { tr } from '../../../util/translation';

import celestial from '../../../assets/item/technique/shard.png';
import fist from '../../../assets/item/technique/fistShard.png';
import blossom from '../../../assets/item/technique/blossomShard.png';
import blood from '../../../assets/item/technique/bloodShard.png';
import cloud from '../../../assets/item/technique/cloudShard.png';
import weapon from '../../../assets/item/technique/weaponShard.png';
import chromatic from '../../../assets/item/technique/chromaticShard.png';
import delve from '../../../assets/item/technique/delveShard.png';
import shadow from '../../../assets/item/technique/shadowShard.png';

import { Realm, realmToTier } from '../../../types/realm';
import {
  chromaticCrystalIV,
  chromaticCrystalV,
  chromaticCrystalVI,
  crystalsMap,
  delveCrystalVI,
  shadowCrystalVI,
} from './crystal';

const shardImage: Omit<{ [key in TechniqueElement]: string }, 'none'> = {
  weapon,
  blood,
  fist,
  celestial,
  cloud,
  blossom,
};

const produceShard = (realm: Realm, element: TechniqueElement): TechniqueShardItem => ({
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard ${realmToTier[realm]} (${elementToName[element]})`,
  displayName: tr(`Technique Shard ${realmToTier[realm]} (${elementToName[element]})`),
  description: tr(
    `The shard of a ${elementToName[element]} technique. Combine 10 to form a Technique Crystal.`,
  ),
  crystal: crystalsMap[realm]?.[element]?.name ?? '',
  icon: shardImage[element],
  stacks: 1,
  rarity: 'mundane',
  realm,
  valueTier: 0.075,
});

type ShardMap = Omit<Record<TechniqueElement, TechniqueShardItem>, 'none'>;
export const shardsIMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('bodyForging', element);
    return map;
  }, {} as ShardMap);
export const shardsI = Object.values(shardsIMap);

export const shardsIIMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('meridianOpening', element);
    return map;
  }, {} as ShardMap);
export const shardsII = Object.values(shardsIIMap);

export const shardsIIIMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('qiCondensation', element);
    return map;
  }, {} as ShardMap);
export const shardsIII = Object.values(shardsIIIMap);

export const shardsIVMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('coreFormation', element);
    return map;
  }, {} as ShardMap);
export const shardsIV = Object.values(shardsIVMap);

export const shardsVMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('pillarCreation', element);
    return map;
  }, {} as ShardMap);
export const shardsV = Object.values(shardsVMap);

export const shardsVIMap: ShardMap = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(function (map, element) {
    map[element] = produceShard('lifeFlourishing', element);
    return map;
  }, {} as ShardMap);
export const shardsVI = Object.values(shardsVIMap);

export const chromaticShardIV: TechniqueShardItem = {
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard IV (Chromatic)`,
  description: `The shard of an unformed technique of unknown type. Combine 10 to form a Technique Crystal.`,
  crystal: chromaticCrystalIV.name,
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 0.075,
};

export const chromaticShardV: TechniqueShardItem = {
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard V (Chromatic)`,
  description: `The shard of an unformed technique of unknown type. Combine 10 to form a Technique Crystal.`,
  crystal: chromaticCrystalV.name,
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 0.075,
};

export const chromaticShardVI: TechniqueShardItem = {
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard VI (Chromatic)`,
  description: `The shard of an unformed technique of unknown type. Combine 10 to form a Technique Crystal.`,
  crystal: chromaticCrystalVI.name,
  icon: chromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.075,
};

export const delveShardVI: TechniqueShardItem = {
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard VI (Delve)`,
  description: `The shard of an unformed technique of unknown type. Combine 10 to form a Technique Crystal.`,
  crystal: delveCrystalVI.name,
  icon: delve,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.075,
};

export const shadowShardVI: TechniqueShardItem = {
  subKind: 'shard',
  kind: 'technique',
  name: `Technique Shard VI (Shadow)`,
  description: `The shard of a dark and shadowy technique. Combine 10 to form a Technique Crystal.`,
  crystal: shadowCrystalVI.name,
  icon: shadow,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0.075,
};

export const shardsMap: Record<Realm, ShardMap | undefined> = {
  bodyForging: shardsIMap,
  meridianOpening: shardsIIMap,
  qiCondensation: shardsIIIMap,
  coreFormation: shardsIVMap,
  mundane: undefined,
  pillarCreation: shardsVMap,
  lifeFlourishing: shardsVIMap,
  worldShaping: undefined,
  innerGenesis: undefined,
  soulAscension: undefined,
};

export const shards = [
  ...shardsI,
  ...shardsII,
  ...shardsIII,
  ...shardsIV,
  ...shardsV,
  ...shardsVI,
  chromaticShardIV,
  chromaticShardV,
  delveShardVI,
  shadowShardVI,
  chromaticShardVI,
];
