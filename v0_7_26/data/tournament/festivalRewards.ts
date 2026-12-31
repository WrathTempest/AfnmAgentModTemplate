// Per-tournament placement-reward builders. Each festival's tournament step declares its own
// `rewards` array (the data lives on the step, not in a central lookup); these helpers just save
// authoring the same escalating ladder by hand for all six progenitors. Every prize is a real,
// verified item resolved from its own definition, so the reward data cannot drift from the items.
//
// The ladder, per the design doc: reach the top 8 for a spirit-stone purse plus the school's
// technique crystal and spirit fruit of the realm above; the top 4 adds the progenitor's Insignia
// (a talisman); the top 2 adds the Sash (clothing); and the champion earns the recipes for both,
// with the stone purse and the crystal/fruit counts scaling 1 / 2 / 3 / 5 up the ladder.

import { Realm, realms } from '../../types/realm';
import { TechniqueElement } from '../../types/element';
import { AffinityFruitItem, ClothingItem, ItemDesc, TalismanItem } from '../../types/item';
import { TournamentRewardTier } from '../../types/event';
import { getNumericReward } from '../../util/getNumericReward';
import { crystalsMap } from '../items/technique/crystal';
import { fruitIMap, fruitIIIMap, fruitIVMap, fruitVMap } from '../items/fruit/fruits';

import { luBuLinInsigniasMap } from '../items/talisman/luBuLinInsignia';
import { diaoGianInsigniasMap } from '../items/talisman/diaoGianInsignia';
import { yingMeihuaInsigniasMap } from '../items/talisman/yingMeihuaInsignia';
import { teJinshuInsigniasMap } from '../items/talisman/teJinshuInsignia';
import { ruGongInsigniasMap } from '../items/talisman/ruGongInsignia';
import { dongTiangInsigniasMap } from '../items/talisman/dongTiangInsignia';

import { luBuLinSashesMap } from '../items/clothing/luBuLinSash';
import { diaoGianSashesMap } from '../items/clothing/diaoGianSash';
import { yingMeihuaSashesMap } from '../items/clothing/yingMeihuaSash';
import { teJinshuSashesMap } from '../items/clothing/teJinshuSash';
import { ruGongSashesMap } from '../items/clothing/ruGongSash';
import { dongTiangSashesMap } from '../items/clothing/dongTiangSash';

type RewardSchool = Exclude<TechniqueElement, 'none'>;

// Affinity fruit exists at Body Forging, Qi Condensation, Core Formation and Pillar Creation, but
// not Meridian Opening, so the "realm above" lookup falls back to the bracket realm's fruit there.
const FRUIT_BY_REALM: Partial<Record<Realm, Record<RewardSchool, AffinityFruitItem>>> = {
  bodyForging: fruitIMap,
  qiCondensation: fruitIIIMap,
  coreFormation: fruitIVMap,
  pillarCreation: fruitVMap,
};

const realmAbove = (realm: Realm): Realm =>
  realms[Math.min(realms.indexOf(realm) + 1, realms.length - 1)];

/** Base spirit-stone purse (roughly the entry fee, realm-scaled), multiplied up each tier. */
const STONE_BASE = 1000;

// The four rungs: the best rank that still earns them, and the multiplier the purse and the
// crystal/fruit counts scale by. `has` marks which one-off unlock a rung introduces.
const TIER_DEFS: {
  placementMin: number;
  mult: number;
  insignia?: boolean;
  sash?: boolean;
  recipes?: boolean;
}[] = [
  { placementMin: 8, mult: 1 },
  { placementMin: 4, mult: 2, insignia: true },
  { placementMin: 2, mult: 3, sash: true },
  { placementMin: 1, mult: 5, recipes: true },
];

const buildFestivalRewards = (opts: {
  realm: Realm;
  school: RewardSchool;
  insignias: Record<Realm, TalismanItem>;
  sashes: Record<Realm, ClothingItem>;
}): TournamentRewardTier[] => {
  const { realm, school, insignias, sashes } = opts;
  const above = realmAbove(realm);
  const crystal = crystalsMap[above]?.[school];
  const fruit = (FRUIT_BY_REALM[above] ?? FRUIT_BY_REALM[realm])?.[school];
  const insignia = insignias[realm];
  const sash = sashes[realm];

  return TIER_DEFS.map((def) => {
    const items: ItemDesc[] = [];
    if (crystal) items.push({ name: crystal.name, stacks: def.mult });
    if (fruit) items.push({ name: fruit.name, stacks: def.mult });
    if (def.insignia && insignia) items.push({ name: insignia.name, stacks: 1 });
    if (def.sash && sash) items.push({ name: sash.name, stacks: 1 });
    if (def.recipes) {
      if (insignia) items.push({ name: `${insignia.name} Recipe`, stacks: 1 });
      if (sash) items.push({ name: `${sash.name} Recipe`, stacks: 1 });
    }
    return {
      placementMin: def.placementMin,
      money: getNumericReward(STONE_BASE, realm, 'Early') * def.mult,
      items,
    };
  });
};

export const luBuLinRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'celestial',
    insignias: luBuLinInsigniasMap,
    sashes: luBuLinSashesMap,
  });

export const diaoGianRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'cloud',
    insignias: diaoGianInsigniasMap,
    sashes: diaoGianSashesMap,
  });

export const yingMeihuaRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'fist',
    insignias: yingMeihuaInsigniasMap,
    sashes: yingMeihuaSashesMap,
  });

export const teJinshuRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'weapon',
    insignias: teJinshuInsigniasMap,
    sashes: teJinshuSashesMap,
  });

export const ruGongRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'blood',
    insignias: ruGongInsigniasMap,
    sashes: ruGongSashesMap,
  });

export const dongTiangRewards = (realm: Realm): TournamentRewardTier[] =>
  buildFestivalRewards({
    realm,
    school: 'blossom',
    insignias: dongTiangInsigniasMap,
    sashes: dongTiangSashesMap,
  });
