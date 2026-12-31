//defense reduction based on stacks
import icon from '../../../assets/item/concoction/dissolvingConcoction.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Dissolving (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {
      vulnerability: {
        value: realms.indexOf(e),
        stat: undefined,
        isItem: true,
        scaling: 'stacks',
        max: {
          value: realms.indexOf(e) * 20,
          stat: undefined,
        },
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

export const dissolvingConcoctions: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Dissolving Concoction (${realmToTier[e]})`,
  description: `A concoction of acid properties. Highly effective at corroding the opponent's defenses. When thrown onto a target, it melts their defenses, opening them up to fierce attacks. The greater the amount of acid, the more effective it is.`,
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const dissolvingConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Dissolving Concoction+ (${realmToTier[e]})`,
  description: `A concoction of acid properties. Highly effective at corroding the opponent's defenses. When thrown onto a target, it melts their defenses, opening them up to fierce attacks. The greater the amount of acid, the more effective it is.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const dissolvingConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Dissolving Concoction S (${realmToTier[e]})`,
  description: `A concoction of acid properties. Highly effective at corroding the opponent's defenses. When thrown onto a target, it melts their defenses, opening them up to fierce attacks. The greater the amount of acid, the more effective it is.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const dissolvingConcoctionMap: Record<Realm, ConcoctionItem> = dissolvingConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const dissolvingConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  dissolvingConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const dissolvingConcoctionSMap: Record<Realm, ConcoctionItem> =
  dissolvingConcoctionsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );
