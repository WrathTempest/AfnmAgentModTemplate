import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { Realm, realms, realmToTier } from '../../../../types/realm';
import { getToxicity } from '../../../../util/getToxicity';

import icon from '../../../../assets/item/pill/barrierEffectivenessPill.png';

const createBuff = (realm: Realm): Buff => ({
  name: `Barrier Enhancement`,
  icon: icon,
  canStack: true,
  buffType: 'Pill',
  stats: {
    barrierMitigation: {
      value: 5 + realms.indexOf(realm) * 2,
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
});

export const barrierEffectivenessPills: CombatPillItem[] = realms.map((e) => ({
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
  name: `Barrier Enhancement Pill (${realmToTier[e]})`,
  description:
    'A pill that enhances and reinforces the qi-barriers the consumer can produce, protecting them from even the most severe harm.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
  valueTier: 1.75,
}));

export const barrierEffectivenessPillsPlus: CombatPillItem[] = realms.map((e) => ({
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
  name: `Barrier Enhancement Pill+ (${realmToTier[e]})`,
  description:
    'A pill that enhances and reinforces the qi-barriers the consumer can produce, protecting them from even the most severe harm.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 1.75,
}));

export const barrierEffectivenessPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.3),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 7,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Barrier Enhancement Pill S (${realmToTier[e]})`,
  description:
    'A pill that enhances and reinforces the qi-barriers the consumer can produce, protecting them from even the most severe harm.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: e,
  valueTier: 1.75,
}));

export const barrierEffectivenessPillMap: Record<Realm, CombatPillItem> =
  barrierEffectivenessPills.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const barrierEffectivenessPillPlusMap: Record<Realm, CombatPillItem> =
  barrierEffectivenessPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const barrierEffectivenessPillSMap: Record<Realm, CombatPillItem> =
  barrierEffectivenessPillsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const allBarrierEffectivenessPills = [
  ...barrierEffectivenessPills,
  ...barrierEffectivenessPillsPlus,
  ...barrierEffectivenessPillsS,
];
