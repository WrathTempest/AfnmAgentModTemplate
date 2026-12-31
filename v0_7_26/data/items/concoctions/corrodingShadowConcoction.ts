import { Buff } from '../../../types/buff';
import { ConcoctionItem } from '../../../types/item';
import { Realm, realmToTier, realms } from '../../../types/realm';

import icon from '../../../assets/item/concoction/corrodingShadowConcoction.png';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Corroding Shadow (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {
      vulnerability: {
        value: realms.indexOf(e) * 4,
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

export const corrodingShadowConcoctions: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Corroding Shadow Concoction (${realmToTier[e]})`,
  description:
    'A concoction of Yinying shadows. When thrown onto a target, it corrodes the very core of their defenses, opening them up to further attacks.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const corrodingShadowConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Corroding Shadow Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of Yinying shadows. When thrown onto a target, it corrodes the very core of their defenses, opening them up to further attacks.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const corrodingShadowConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Corroding Shadow Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of Yinying shadows. When thrown onto a target, it corrodes the very core of their defenses, opening them up to further attacks.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const corrodingShadowConcoctionMap: Record<Realm, ConcoctionItem> =
  corrodingShadowConcoctions.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const corrodingShadowConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  corrodingShadowConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const corrodingShadowConcoctionSMap: Record<Realm, ConcoctionItem> =
  corrodingShadowConcoctionsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );
