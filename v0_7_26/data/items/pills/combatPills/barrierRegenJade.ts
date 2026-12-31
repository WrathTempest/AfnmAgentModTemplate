import { CombatPillItem } from '../../../../types/item';
import image from '../../../../assets/item/pill/barrierRegenJade.png';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { Buff } from '../../../../types/buff';
import { getExpectedBarrier } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import { getTechniqueSlots } from '../../../../util/getTechniqueSlots';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';
import { getVitalityMultiplier } from '../../../../util/battleLengthToTTK';

const getBarrierAmount = (realm: Realm, multiplier: number): number => {
  return Math.floor(
    getExpectedBarrier(realm, 'Early') *
      getVitalityMultiplier(realm, 'Early') *
      getPillRealmMultiplier(realm) *
      multiplier,
  );
};

const createBuff = (realm: Realm): Buff => {
  return {
    name: `Turtle Reaper Jade (${realmToTier[realm]})`,
    icon: image,
    canStack: true,
    buffType: 'Pill',
    stats: undefined,
    beforeTechniqueEffects: [
      {
        kind: 'barrier',
        amount: {
          value: getBarrierAmount(realm, 0.5 / (getTechniqueSlots(realm) * 3)),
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

export const barrierRegenJades: CombatPillItem[] = realms.map((e): CombatPillItem => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.4),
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
  name: `Turtle Reaper Jade (${realmToTier[e]})`,
  description:
    'When this jade is cracked it releases a thick, viscous qi that envelops the user in a reflective shell. Though this can be used to protect against attacks, inadvertent use can lead to the user becoming trapped in the slowly-hardening substance. Deaths to this is an ever-present threat in the mines from which it is harvested, giving it its morbid name.',
  icon: image,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const barrierRegenJadeMap: Record<Realm, CombatPillItem> = barrierRegenJades.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
