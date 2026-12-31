import { getFlatHealth } from '../../../util/battleLengthToTTK';
//Damage per technique concoction
import icon from '../../../assets/item/concoction/toxicConcoction.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Toxic (${realmToTier[e]})`,
    icon,
    canStack: true,
    stats: {},
    beforeTechniqueEffects: [
      {
        kind: 'damageSelf',
        amount: {
          value: Math.floor(getFlatHealth(e, 'Early') / 9 / getTechniqueSlots(e)),
          stat: undefined,
          isItem: true,
        },
      },
    ],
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

export const toxicConcoctions: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  kind: 'concoction',
  name: `Toxic Concoction (${realmToTier[e]})`,
  description:
    'A concoction of grueling poisons. When thrown onto a target, it coats them and invades their body, causing them to suffer the effects of the poison.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const toxicConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Toxic Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of grueling poisons. When thrown onto a target, it coats them and invades their body, causing them to suffer the effects of the poison.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const toxicConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'buffTarget',
      buff: createBuff(e),
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'concoction',
  name: `Toxic Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of grueling poisons. When thrown onto a target, it coats them and invades their body, causing them to suffer the effects of the poison.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const toxicConcoctionMap: Record<Realm, ConcoctionItem> = toxicConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const toxicConcoctionPlusMap: Record<Realm, ConcoctionItem> = toxicConcoctionsPlus.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const toxicConcoctionSMap: Record<Realm, ConcoctionItem> = toxicConcoctionsS.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);
