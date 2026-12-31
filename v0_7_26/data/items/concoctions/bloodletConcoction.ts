//Damage per round concoction
import icon from '../../../assets/item/concoction/bloodletConcoction.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getFlatHealth } from '../../../util/battleLengthToTTK';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Bloodletting (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {},
    onRoundEffects: [
      {
        kind: 'damageSelf',
        amount: {
          value: getFlatHealth(e, 'Early') / 9,
          stat: undefined,
          isItem: true,
        },
      },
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

export const bloodletConcoctions: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  kind: 'concoction',
  name: `Bloodlet Concoction (${realmToTier[e]})`,
  description:
    'A concoction of twisting reagents. When thrown onto a target, it invades their body and opens wounds that bleed them dry.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const bloodletConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'concoction',
  name: `Bloodlet Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of twisting reagents. When thrown onto a target, it invades their body and opens wounds that bleed them dry.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const bloodletConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  kind: 'concoction',
  name: `Bloodlet Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of twisting reagents. When thrown onto a target, it invades their body and opens wounds that bleed them dry.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const bloodletConcoctionMap: Record<Realm, ConcoctionItem> = bloodletConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const bloodletConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  bloodletConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const bloodletConcoctionSMap: Record<Realm, ConcoctionItem> = bloodletConcoctionsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);
