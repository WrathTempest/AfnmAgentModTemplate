import { DeviceItem, Realm, realms } from '../../../types';
import { realmToTier } from '../../../types/realm';
import growthTotemIcon from '../../../assets/item/devices/growthTotem2.png';
import { vita, condensedVita } from '../../crops/soilConditions';

export const vitaGrowthTotemDevices: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Vita Growth Totem (' + realmToTier[realm] + ')',
      description:
        'Broad green leaves unfurl from a wooden vessel, cradling a luminous seedling at their center. Azure essence pools within, radiating waves of pure vitality that quicken growth and enrich the soil itself.',
      icon: growthTotemIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      deviceEffects: [
        { type: 'growthBoost', boostAmount: (index + 1) * 0.18 },
        {
          type: 'universalSoil',
          soilConditions: [vita.name, condensedVita.name],
        },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);
