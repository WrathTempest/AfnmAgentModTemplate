import { MountItem } from '../../../types/item';

import icon from '../../../assets/item/mount/flyingSwordG1.png';
import { Realm, realmToName, realmToTier, realms } from '../../../types/realm';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { tr } from '../../../util/translation';

export const transportSwords: MountItem[] = realms.map((e, _i) => ({
  kind: 'mount',
  speed: getMountSpeed(e, 'Early', 0.75),
  name: `Grade ${realmToTier[e]} Flying Sword`,
  displayName: tr(`Grade ${realmToTier[e]} Flying Sword`),
  description: tr(
    `A flying sword designed for use by a ${realmToName[e]} realm cultivator. Has a low qi requirement, but an equally low speed.`,
  ),
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: e,
}));

export const transportSwordMap: Record<Realm, MountItem> = transportSwords.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {} as Record<Realm, MountItem>,
);
