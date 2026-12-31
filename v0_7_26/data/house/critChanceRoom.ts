import { AllOut } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getScaledStat } from '../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../types/stat';

import icon from '../../assets/house/honedEdge.png';

export const critChanceRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Honed Edge (${realmToTier[realm]})`,
      displayName: `Honed Edge (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        critchance: {
          value: 2.5,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        power: {
          value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.05),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(15, realm, 'Early'),
  name: `Honing Kit (${realmToTier[realm]})`,
  description:
    'This room is filled with a wide variety of whetstones, grinders, and polishes. Using a combination of these tools, the user can sharpen their weapon to a razor edge, allowing them to cut through even the toughest of defenses with ease',
  realm: realm,
  rarity: 'empowered',
  icon: AllOut,
  buildMonths: 3,
}));

export const critChanceRoomMap: Record<Realm, BuffRoom> = critChanceRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
