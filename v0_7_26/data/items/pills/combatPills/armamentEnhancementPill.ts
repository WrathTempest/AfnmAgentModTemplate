import { Buff } from '../../../../types/buff';
import { CombatPillItem } from '../../../../types/item';
import { expectedArtefactPowerPerMeridian } from '../../../../types/stat';

import icon from '../../../../assets/item/pill/armamentEnhancementPill.png';
import { getScaledStat } from '../../../../util/entityUtils';
import { getToxicity } from '../../../../util/getToxicity';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

const createBuff = (e: Realm): Buff => {
  return {
    name: `Armament Enhancement (${realmToTier[e]})`,
    icon: icon,
    canStack: true,
    buffType: 'Pill',
    stats: {
      artefactpower: {
        value: Math.floor(
          getScaledStat(e, 'Early', expectedArtefactPowerPerMeridian) *
            getPillRealmMultiplier(e) *
            0.25,
        ),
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

export const armamentEnhancementPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Armament Enhancement Pill (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers meridians with raging energy, the perfect fuel to empower formation-artefacts that pull from it.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const armamentEnhancementPillsPlus: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Armament Enhancement Pill+ (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers meridians with raging energy, the perfect fuel to empower formation-artefacts that pull from it.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const armamentEnhancementPillsS: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.25),
  effects: [
    {
      kind: 'buffSelf',
      buff: createBuff(e),
      amount: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Armament Enhancement Pill S (${realmToTier[e]})`,
  description:
    'A pill that floods the consumers meridians with raging energy, the perfect fuel to empower formation-artefacts that pull from it.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const armamentEnhancementPillMap: Record<Realm, CombatPillItem> =
  armamentEnhancementPills.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const armamentEnhancementPillPlusMap: Record<Realm, CombatPillItem> =
  armamentEnhancementPillsPlus.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const armamentEnhancementPillSMap: Record<Realm, CombatPillItem> =
  armamentEnhancementPillsS.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, CombatPillItem>,
  );

export const allArmamentEnhancementPills = [
  ...armamentEnhancementPills,
  ...armamentEnhancementPillsPlus,
  ...armamentEnhancementPillsS,
];
