//defense reduction based on stacks
import icon from '../../../assets/item/concoction/sickeningConcoction.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Sickening (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {
      weakness: {
        value: realms.indexOf(e),
        stat: undefined,
        scaling: 'stacks',
      },
    },
    onRoundEffects: [
      {
        kind: 'negate',
      },
    ],
    stacks: 1,
  };
};

export const sickeningConcoctions: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 3,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Sickening Concoction (${realmToTier[e]})`,
  description: `A concoction of a potent and sickening nature. Brewed to affect all creatures, this concoction, when thrown onto a target, fills them with overwhelming weakness and fatigue, leaving them vulnerable to even the most basic of attacks. The more of the concoction that covers them, the more debilitated they become.`,
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const sickeningConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 4,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Sickening Concoction+ (${realmToTier[e]})`,
  description: `A concoction of a potent and sickening nature. Brewed to affect all creatures, this concoction, when thrown onto a target, fills them with overwhelming weakness and fatigue, leaving them vulnerable to even the most basic of attacks. The more of the concoction that covers them, the more debilitated they become.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const sickeningConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 5,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Sickening Concoction S (${realmToTier[e]})`,
  description: `A concoction of a potent and sickening nature. Brewed to affect all creatures, this concoction, when thrown onto a target, fills them with overwhelming weakness and fatigue, leaving them vulnerable to even the most basic of attacks. The more of the concoction that covers them, the more debilitated they become.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const sickeningConcoctionMap: Record<Realm, ConcoctionItem> = sickeningConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const sickeningConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  sickeningConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const sickeningConcoctionSMap: Record<Realm, ConcoctionItem> = sickeningConcoctionsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);
