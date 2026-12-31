import { Realm, Buff, realmToTier, ConcoctionItem, realms } from '../../../types';

import icon from '../../../assets/item/concoction/entanglingConcoction.png';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Entangled (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {
      weakness: {
        value: 3 + 2 * realms.indexOf(e),
        stat: undefined,
      },
      vulnerability: {
        value: 3 + 2 * realms.indexOf(e),
        stat: undefined,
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

export const entanglingConcoctions: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Entangling Concoction (${realmToTier[e]})`,
  description:
    'A concoction of finely distilled sticky substances. When thrown onto a target, it coats them and instantly hardens, restricting their movements for a short while.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const entanglingConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Entangling Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of finely distilled sticky substances. When thrown onto a target, it coats them and instantly hardens, restricting their movements for a short while.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const entanglingConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Entangling Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of finely distilled sticky substances. When thrown onto a target, it coats them and instantly hardens, restricting their movements for a short while.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const entanglingConcoctionMap: Record<Realm, ConcoctionItem> = entanglingConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const entanglingConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  entanglingConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const entanglingConcoctionSMap: Record<Realm, ConcoctionItem> =
  entanglingConcoctionsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );
