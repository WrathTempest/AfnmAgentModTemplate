import { getFlatHealth } from '../../../util/battleLengthToTTK';
//disruption damage concoction
import icon from '../../../assets/item/concoction/spiritRendConcoction.png';
import { ConcoctionItem, Realm, realms, realmToTier } from '../../../types';

export const spiritRendConcoctions: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: {
        value: Math.floor(getFlatHealth(e, 'Early') / 1.8),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Spirit Rend Concoction (${realmToTier[e]})`,
  description:
    'A concoction of ethereal nature. When thrown onto a target, it interrupts the flow of their magicks and dissolves their defenses.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const spiritRendConcoctionsPlus: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: {
        value: Math.floor(getFlatHealth(e, 'Early')),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Spirit Rend Concoction+ (${realmToTier[e]})`,
  description:
    'A concoction of ethereal nature. When thrown onto a target, it interrupts the flow of their magicks and dissolves their defenses.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const spiritRendConcoctionsS: ConcoctionItem[] = realms.map((e) => ({
  effects: [
    {
      kind: 'damage',
      damageType: 'disruption',
      amount: {
        value: Math.floor(getFlatHealth(e, 'Early') * 1.3),
        stat: undefined,
        isItem: true,
      },
    },
  ],
  kind: 'concoction',
  name: `Spirit Rend Concoction S (${realmToTier[e]})`,
  description:
    'A concoction of ethereal nature. When thrown onto a target, it interrupts the flow of their magicks and dissolves their defenses.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const spiritRendConcoctionMap: Record<Realm, ConcoctionItem> = spiritRendConcoctions.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, ConcoctionItem>,
);

export const spiritRendConcoctionPlusMap: Record<Realm, ConcoctionItem> =
  spiritRendConcoctionsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );

export const spiritRendConcoctionSMap: Record<Realm, ConcoctionItem> =
  spiritRendConcoctionsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, ConcoctionItem>,
  );
