import { CraftingBuff, FlameItem, Realm, realms, realmToTier } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import icon from '../../../assets/item/flame/purifyingFlame.png';

// Purity has shifted from adding stars straight onto the finished item to
// lifting the perfection / completion caps (`bonusMaximumQuality`) and,
// on the upgraded tier, granting a single potential star when the craft
// actually reaches the new top tier (`bonusQuality`). Each per-realm buff
// keeps the realm tag so it can be looked up by realm when the flame is
// equipped, mirroring the previous `Unsealing Purity` arrangement.
export const purityBuff: CraftingBuff[] = realms.map((e) => {
  const isUpgraded = realms.indexOf(e) >= realms.indexOf('pillarCreation');
  const isLifeFlourishing = realms.indexOf(e) >= realms.indexOf('lifeFlourishing');
  return {
    name: `Purity (${realmToTier[e]})`,
    icon: icon,
    canStack: false,
    stats: undefined,
    effects: [],
    stacks: 1,
    displayLocation: 'none',
    bonusMaximumQuality: {
      value: isUpgraded ? 2 : 1,
      stat: undefined,
    },
    bonusQuality: isLifeFlourishing ? { value: 1, stat: undefined } : undefined,
    realm: e,
  };
});

export const purityBuffMap: Record<Realm, CraftingBuff> = purityBuff.reduce(
  (map, e) => {
    map[e.realm!] = e;
    return map;
  },
  {} as Record<Realm, CraftingBuff>,
);

export const purityFlameIV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: purityBuffMap.coreFormation, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'coreFormation',
      'Early',
      {
        pool: 0,
        control: -2,
        intensity: -3,
      },
      'flame',
    ),
    extraFlameSlots: 1,
    maxpool: -100,
  },
  name: 'Purifying Flame',
  description:
    "A flame that is told to radiate a somewhat holy feeling. Legends tell of it's fame across the land, lauded as one of the greatest assistive tools. Materials refined using this flame are supposed to be cleansed beyond what anything else has been found to achieve. The legends tell nothing of it's source, and if found, would throw the crafting world into a frenzy. The legends speak of one additional effect of this flame. One that 'unlocks' the true power of the items it creates.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
};

export const purityFlameV: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: purityBuffMap.pillarCreation, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'pillarCreation',
      'Early',
      {
        pool: 0,
        control: -2,
        intensity: -3,
      },
      'flame',
    ),
    extraFlameSlots: 1,
    maxpool: -150,
  },
  name: 'Purifying Flame (V)',
  description:
    "A flame that is told to radiate a somewhat holy feeling. Legends tell of it's fame across the land, lauded as one of the greatest assistive tools. Materials refined using this flame are supposed to be cleansed beyond what anything else has been found to achieve. The legends tell nothing of it's source, and if found, would throw the crafting world into a frenzy. The legends speak of one additional effect of this flame. One that 'unlocks' the true power of the items it creates.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: purityFlameIV,
};

export const purityFlameVI: FlameItem = {
  kind: 'flame',
  buffs: [{ buff: purityBuffMap.lifeFlourishing, buffStacks: { value: 1, stat: undefined } }],
  stats: {
    ...getCraftingEquipmentStats(
      'lifeFlourishing',
      'Early',
      {
        pool: 0,
        control: -2,
        intensity: -3,
      },
      'flame',
    ),
    extraFlameSlots: 1,
    maxpool: -200,
  },
  name: 'Purifying Flame (VI)',
  description:
    "A flame that is told to radiate a somewhat holy feeling. Legends tell of it's fame across the land, lauded as one of the greatest assistive tools. Materials refined using this flame are supposed to be cleansed beyond what anything else has been found to achieve. The legends tell nothing of it's source, and if found, would throw the crafting world into a frenzy. The legends speak of one additional effect of this flame. One that 'unlocks' the true power of the items it creates.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: purityFlameV,
};

export const purityFlames = [purityFlameIV, purityFlameV, purityFlameVI];
