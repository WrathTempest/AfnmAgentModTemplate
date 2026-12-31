import { RecuperationItem } from '../../../types/item';

import icon from '../../../assets/item/pill/recuperationPill.png';
import { Realm, realmToName, realmToTier, realms } from '../../../types/realm';
import { tr } from '../../../util/translation';

export const recuperationPills: RecuperationItem[] = realms.map((e) => ({
  kind: 'recuperation',
  name: `Recuperation Pill (${realmToTier[e]})`,
  displayName: tr(`Recuperation Pill (${realmToTier[e]})`),
  description: tr(
    `A pill that aids the natural healing process. This pill only affects those in the ${realmToName[e]} realm.`,
  ),
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e,
}));

export const recuperationPillMap: Record<Realm, RecuperationItem> = recuperationPills.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, RecuperationItem>,
);
