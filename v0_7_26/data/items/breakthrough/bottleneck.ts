import { BreakthroughItem } from '../../../types/item';
import { Realm, realmToName, realmToTier, realms } from '../../../types/realm';
import { tr } from '../../../util/translation';

import icon from '../../../assets/item/pill/bottleneckBreakthroughPill.png';

const bottleneckBreakthroughPill: BreakthroughItem[] = realms.map((realm) => ({
  kind: 'breakthrough',
  name: `Bottleneck Pill (${realmToTier[realm]})`,
  displayName: tr(`Early Bottleneck Pill (${realmToTier[realm]})`),
  description: tr(
    `A pill that allows a ${realmToName[realm]} cultivator to pass the Early bottleneck.`,
  ),
  icon,
  realm,
  rarity: 'qitouched',
  stacks: 1,
  valueTier: 1.5,
}));

export const bottleneckBreakthroughPillMap: Record<Realm, BreakthroughItem> =
  bottleneckBreakthroughPill.reduce(
    function (map, obj) {
      map[obj.realm] = obj;
      return map;
    },
    {} as Record<Realm, BreakthroughItem>,
  );

const bottleneckBreakthroughPillPlus: BreakthroughItem[] = realms.map((realm) => ({
  kind: 'breakthrough',
  name: `Bottleneck Pill+ (${realmToTier[realm]})`,
  displayName: tr(`Middle Bottleneck Pill (${realmToTier[realm]})`),
  description: tr(
    `A pill that allows a ${realmToName[realm]} cultivator to pass the Middle bottleneck.`,
  ),
  icon,
  realm,
  rarity: 'empowered',
  stacks: 1,
  valueTier: 1.5,
}));

export const bottleneckBreakthroughPillPlusMap: Record<Realm, BreakthroughItem> =
  bottleneckBreakthroughPillPlus.reduce(
    function (map, obj) {
      map[obj.realm] = obj;
      return map;
    },
    {} as Record<Realm, BreakthroughItem>,
  );

export const bottleneckBreakthroughPills = [
  ...bottleneckBreakthroughPill,
  ...bottleneckBreakthroughPillPlus,
];
