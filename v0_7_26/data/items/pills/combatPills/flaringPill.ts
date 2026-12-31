import { CombatPillItem } from '../../../../types/item';

import icon from '../../../../assets/item/pill/flaringPill.png';
import { getToxicity } from '../../../../util/getToxicity';
import { Realm, realmToTier, realms } from '../../../../types/realm';
import { getScaledStat } from '../../../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../../../types/stat';
import { getPillRealmMultiplier } from '../../../../util/getPillRealmMultiplier';

export const ancientFlaringPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: getToxicity(e, 0.4),
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: `Ancient Flaring Pill (${realmToTier[e]})`,
        icon: icon,
        canStack: true,
        buffType: 'Pill',
        stats: {
          power: {
            value: Math.floor(
              getScaledStat(e, 'Late', expectedPowerPerMuscle) * getPillRealmMultiplier(e) * 0.75,
            ),
            stat: undefined,
            isItem: true,
          },
        },
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.03,
              stat: 'maxhp',
            },
            damageType: 'true',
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
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  kind: 'pill',
  name: `Ancient Flaring Pill (${realmToTier[e]})`,
  description:
    'A pill that burns the consumers body to greatly enhance their strength. This pill was concocted eons ago, and has absorbed centuries of qi to enhance its effects.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: e,
}));

export const ancientFlaringPillMap: Record<Realm, CombatPillItem> = ancientFlaringPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
