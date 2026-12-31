import { CombatPillItem, Realm, realms, realmToTier } from '../../../../types';
import icon from '../../../../assets/item/pill/soulMendingPill.png';

const description =
  'Soul marrow ought not exist. It was part of a person once, until the firmament broke their soul at the threshold of Life Flourishing and scattered the pieces into qi-rich pockets of the world. Bound into a pill, the marrow seeks the toxic traces of older pills with a kind of hunger, drawing it down and out. Like calls to like, and the marrow recognises wrongness in qi because it is wrongness itself.';

export const soulMendingPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
  tooltip: 'Cleanse <num>25%</num> of your current toxicity',
  effects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.25,
        stat: 'toxicity',
      },
    },
  ],
  kind: 'pill',
  name: `Soul Mending Pill (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const soulMendingPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
  tooltip: 'Cleanse <num>35%</num> of your current toxicity',
  effects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.35,
        stat: 'toxicity',
      },
    },
  ],
  kind: 'pill',
  name: `Soul Mending Pill+ (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.5,
}));

export const soulMendingPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 0,
  tooltip: 'Cleanse <num>45%</num> of your current toxicity',
  effects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.45,
        stat: 'toxicity',
      },
    },
  ],
  kind: 'pill',
  name: `Soul Mending Pill S (${realmToTier[e]})`,
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2.5,
}));

export const soulMendingPillMap: Record<Realm, CombatPillItem> = soulMendingPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const soulMendingPillPlusMap: Record<Realm, CombatPillItem> = soulMendingPillsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const soulMendingPillSMap: Record<Realm, CombatPillItem> = soulMendingPillsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const allSoulMendingPills = [
  ...soulMendingPills,
  ...soulMendingPillsPlus,
  ...soulMendingPillsS,
];
