import {
  Realm,
  Buff,
  realmToTier,
  CombatPillItem,
  realms,
  TechniqueElement,
  elementToName,
  techniqueElements,
} from '../../../../types';
import { getToxicity } from '../../../../util/getToxicity';
import { tr } from '../../../../util/translation';

import fistIcon from '../../../../assets/item/pill/fistBoostPill.png';
import weaponIcon from '../../../../assets/item/pill/weaponBoostPill.png';
import bloodIcon from '../../../../assets/item/pill/bloodBoostPill.png';
import blossomIcon from '../../../../assets/item/pill/blossomBoostPill.png';
import cloudIcon from '../../../../assets/item/pill/cloudBoostPill.png';
import celestialIcon from '../../../../assets/item/pill/celestialBoostPill.png';

const iconMap: Record<TechniqueElement, string> = {
  fist: fistIcon,
  weapon: weaponIcon,
  blood: bloodIcon,
  blossom: blossomIcon,
  cloud: cloudIcon,
  celestial: celestialIcon,
  none: '',
};

const createBuff = (realm: Realm, element: TechniqueElement): Buff => {
  return {
    name: `${elementToName[element]} Boost (${realmToTier[realm]})`,
    displayName: tr(`${elementToName[element]} Boost (${realmToTier[realm]})`),
    icon: iconMap[element],
    buffType: 'Pill',
    canStack: true,
    stats: {
      [element + 'Boost']: {
        value: realms.indexOf(realm) * 10,
        stat: undefined,
        isItem: true,
      },
    },
    onRoundEffects: [
      {
        kind: 'add',
        amount: {
          value: -1,
          stat: undefined,
        },
      },
    ],
    stacks: 1,
  };
};

export const boostPills: Record<TechniqueElement, CombatPillItem[]> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = realms.map((e) => ({
        pillKind: 'combat',
        toxicity: getToxicity(e, 0.3),
        effects: [
          {
            kind: 'buffSelf',
            buff: createBuff(e, element),
            amount: {
              value: 3,
              stat: undefined,
            },
          },
        ],
        kind: 'pill',
        name: `${elementToName[element]} Boost Pill (${realmToTier[e]})`,
        displayName: tr(`${elementToName[element]} Boost Pill (${realmToTier[e]})`),
        description:
          'A pill that distils the power of a particular school of techniques into a compact form, giving a sudden burst to efficacy for a short time.',
        icon: iconMap[element],
        stacks: 1,
        rarity: 'qitouched',
        realm: e,
      }));
      return map;
    },
    {} as Record<TechniqueElement, CombatPillItem[]>,
  );

export const boostPillsPlus: Record<TechniqueElement, CombatPillItem[]> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = realms.map((e) => ({
        pillKind: 'combat',
        toxicity: getToxicity(e, 0.3),
        effects: [
          {
            kind: 'buffSelf',
            buff: createBuff(e, element),
            amount: {
              value: 5,
              stat: undefined,
            },
          },
        ],
        kind: 'pill',
        name: `${elementToName[element]} Boost Pill+ (${realmToTier[e]})`,
        displayName: tr(`${elementToName[element]} Boost Pill+ (${realmToTier[e]})`),
        description:
          'A pill that distils the power of a particular school of techniques into a compact form, giving a sudden burst to efficacy for a short time.',
        icon: iconMap[element],
        stacks: 1,
        rarity: 'empowered',
        realm: e,
      }));
      return map;
    },
    {} as Record<TechniqueElement, CombatPillItem[]>,
  );

export const boostPillsS: Record<TechniqueElement, CombatPillItem[]> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = realms.map((e) => ({
        pillKind: 'combat',
        toxicity: getToxicity(e, 0.3),
        effects: [
          {
            kind: 'buffSelf',
            buff: createBuff(e, element),
            amount: {
              value: 7,
              stat: undefined,
            },
          },
        ],
        kind: 'pill',
        name: `${elementToName[element]} Boost Pill S (${realmToTier[e]})`,
        displayName: tr(`${elementToName[element]} Boost Pill S (${realmToTier[e]})`),
        description:
          'A pill that distils the power of a particular school of techniques into a compact form, giving a sudden burst to efficacy for a short time.',
        icon: iconMap[element],
        stacks: 1,
        rarity: 'resplendent',
        realm: e,
      }));
      return map;
    },
    {} as Record<TechniqueElement, CombatPillItem[]>,
  );

export const boostPillMap: Record<TechniqueElement, Record<Realm, CombatPillItem>> = Object.entries(
  boostPills,
).reduce(
  (map, [element, pills]) => {
    map[element] = pills.reduce(
      (realmMap, pill) => {
        realmMap[pill.realm] = pill;
        return realmMap;
      },
      {} as Record<Realm, CombatPillItem>,
    );
    return map;
  },
  {} as Record<TechniqueElement, Record<Realm, CombatPillItem>>,
);

export const boostPillPlusMap: Record<
  TechniqueElement,
  Record<Realm, CombatPillItem>
> = Object.entries(boostPillsPlus).reduce(
  (map, [element, pills]) => {
    map[element] = pills.reduce(
      (realmMap, pill) => {
        realmMap[pill.realm] = pill;
        return realmMap;
      },
      {} as Record<Realm, CombatPillItem>,
    );
    return map;
  },
  {} as Record<TechniqueElement, Record<Realm, CombatPillItem>>,
);

export const boostPillSMap: Record<
  TechniqueElement,
  Record<Realm, CombatPillItem>
> = Object.entries(boostPillsS).reduce(
  (map, [element, pills]) => {
    map[element] = pills.reduce(
      (realmMap, pill) => {
        realmMap[pill.realm] = pill;
        return realmMap;
      },
      {} as Record<Realm, CombatPillItem>,
    );
    return map;
  },
  {} as Record<TechniqueElement, Record<Realm, CombatPillItem>>,
);

export const allBoostPills: CombatPillItem[] = [
  ...Object.values(boostPills).flat(),
  ...Object.values(boostPillsPlus).flat(),
  ...Object.values(boostPillsS).flat(),
];
