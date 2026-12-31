import { Bolt } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getMountSpeed } from '../../util/getMountSpeed';

import icon from '../../assets/house/hasteInfusion.png';

export const speedRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Haste Infusion (${realmToTier[realm]})`,
      displayName: `Haste Infusion (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {},
      speedScalesWithRoomEffectiveness: true,
      speed: getMountSpeed(realm, 'Early', 0.2),
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(10, realm, 'Early'),
  name: `Mount Charging Station (${realmToTier[realm]})`,
  description:
    'This room contains an inscribed circle that can infuse a flying sword with a concentrated and very specifically designed burst of qi. For a while after this treatment, the mount will soar through the skies with renewed haste, bringing its rider to their destination in record time.',
  realm: realm,
  rarity: 'qitouched',
  icon: Bolt,
  buildMonths: 3,
}));

export const speedRoomMap: Record<Realm, BuffRoom> = speedRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
