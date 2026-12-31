import { CombatPillItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/pill/denseToxinPill.png';

export const denseToxinPills: CombatPillItem[] = realms.map((e) => ({
  pillKind: 'combat',
  toxicity: 1,
  tooltip:
    'Gain <num>1%</num> barrier for every <num>1%</num> toxicity you have available, then completely fill your toxicity.',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: undefined,
        eqn: '(1 - toxicity/maxtoxicity) * maxbarrier',
      },
    },
    {
      kind: 'cleanseToxicity',
      amount: {
        value: -1,
        stat: undefined,
        eqn: 'maxtoxicity - toxicity',
      },
    },
  ],
  kind: 'pill',
  name: `Dense Toxin Pill (${realmToTier[e]})`,
  description:
    'The fruits of the mad research of the alchemist Mao. When consumed it floods the meridians with a potent toxin-stimulant that expels qi in an almighty wave. Though officially for defensive purposes, it is said that Mao Mao herself consumes it regularly alone in her lab, her hysterical laughter echoing through the halls of the Celadon Flame.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
  valueTier: 2,
}));

export const denseToxinPillMap: Record<Realm, CombatPillItem> = denseToxinPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, CombatPillItem>,
);
