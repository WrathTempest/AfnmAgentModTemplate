import { DeviceItem, Realm, realms } from '../../../types';
import { realmToTier } from '../../../types/realm';
import growthTotemIcon from '../../../assets/item/devices/growthTotem1.png';

export const growthTotemDevices: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Growth Totem (' + realmToTier[realm] + ')',
      description:
        'A clay vessel cradled in carved hands, brimming with verdant energy. Glowing seedlings sprout from its rim while azure currents spiral around its base, saturating nearby soil with concentrated life force.',
      icon: growthTotemIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      deviceEffects: [{ type: 'growthBoost', boostAmount: (index + 1) * 0.2 }],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);
