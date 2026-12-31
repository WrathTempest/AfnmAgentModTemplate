//reduces damage dealt by 5% + 2% per realm via an outgoing technique amplifier;
//stacks only set the debuff's duration (one stack consumed per round).
import icon from '../../../assets/item/concoction/enfeeblingConcoction.png';
import { Buff, ConcoctionItem, Realm, realms, realmToTier } from '../../../types';

const createBuff = (e: Realm): Buff => {
  const realmIndex = realms.indexOf(e);
  // 5% base + 2% per realm tier. mundane=5%, bodyForging=7%, meridianOpening=9%, ...
  // The amplifier value is the direct damage multiplier (1 - reduction).
  const reductionPercent = 0.05 + 0.02 * realmIndex;
  const multiplier = 1 - reductionPercent;
  return {
    name: 'Enfeebled',
    icon,
    canStack: true,
    stats: undefined,
    techniqueAmplifierEffects: [
      {
        appliesTo: ['damage'],
        amplifier: { value: multiplier, stat: undefined },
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

export const enfeeblingConcoctions: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Enfeebling Concoction (${realmToTier[e]})`,
  description:
    'A concoction of reactive substances. When thrown onto a target, the reaction expands, restricting their movements and sapping their strength. The more coated they are, the more the reaction swells, increasing its effect.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const enfeeblingConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Enfeebling Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of reactive substances. When thrown onto a target, the reaction expands, restricting their movements and sapping their strength. The more coated they are, the more the reaction swells, increasing its effect.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const enfeeblingConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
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
  name: `Enfeebling Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of reactive substances. When thrown onto a target, the reaction expands, restricting their movements and sapping their strength. The more coated they are, the more the reaction swells, increasing its effect.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const enfeeblingConcoctionMap: Record<Realm, ConcoctionItem> = enfeeblingConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const enfeeblingConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  enfeeblingConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const enfeeblingConcoctionSMap: Record<Realm, ConcoctionItem> =
  enfeeblingConcoctionsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );
