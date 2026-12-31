import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/deadlyEyePill.png';

const createBuff = (realm: Realm): Buff => ({
  name: `Deadly Eye`,
  icon: icon,
  canStack: true,
  buffType: 'Pill',
  stats: {
    critchance: {
      value: 6 + Math.floor(realms.indexOf(realm) / 2),
      stat: undefined,
    },
    critmultiplier: {
      value: 16 + realms.indexOf(realm) * 4,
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
});

export const deadlyEyePills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Deadly Eye Pill (${realmToTier[e]})`,
  description:
    'A pill that enhances the consumers perception, allowing them to easily identify and strike weakpoints.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
  valueTier: 2,
}));

export const deadlyEyePillMap: Record<Realm, CombatPillItem> = deadlyEyePills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);

export const mysticDeadlyEyePills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Mystic Deadly Eye Pill (${realmToTier[e]})`,
  description:
    'A pill that enhances the consumers perception, allowing them to easily identify and strike weakpoints.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 2,
}));

export const mysticDeadlyEyePillMap: Record<Realm, CombatPillItem> = mysticDeadlyEyePills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
