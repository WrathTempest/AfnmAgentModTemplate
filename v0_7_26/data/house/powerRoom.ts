import { SportsKabaddi } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getScaledStat } from '../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../types/stat';

import icon from '../../assets/house/practised.png';

export const powerRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Practised (${realmToTier[realm]})`,
      displayName: `Practised (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        power: {
          value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(15, realm, 'Early'),
  name: `Practise Post (${realmToTier[realm]})`,
  description:
    'At the center of this room stands a practise post, infused with qi to lash out at the user to enhance their responses in combat. Training within this room will allow the user to temporarily hone their techniques and bring out the full potential of their power.',
  realm: realm,
  rarity: 'empowered',
  icon: SportsKabaddi,
  buildMonths: 3,
}));

export const powerRoomMap: Record<Realm, BuffRoom> = powerRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
