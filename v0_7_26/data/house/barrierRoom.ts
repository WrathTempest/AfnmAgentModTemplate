import { getFlatHealth } from '../../util/battleLengthToTTK';
import { BlurCircular } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/energizedDantian.png';

export const barrierRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Energized Dantian (${realmToTier[realm]})`,
      displayName: `Energized Dantian (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        maxbarrier: {
          value: Math.floor(getFlatHealth(realm, 'Early') * 1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 4,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(30, realm, 'Early'),
  name: `Dantian Energizer (${realmToTier[realm]})`,
  description:
    'A large array stands within this room, continuously circulating qi through its occupants. Any who meditate within will find their dantian stimulated, temporarily swelling its capacity and reinforcing the barrier that can be projected from it to protect the users body from harm.',
  realm: realm,
  rarity: 'empowered',
  icon: BlurCircular,
  buildMonths: 3,
}));

export const barrierRoomMap: Record<Realm, BuffRoom> = barrierRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
