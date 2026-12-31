import { DeviceItem, Realm, realms } from '../../../types';
import { realmToTier } from '../../../types/realm';
import { blazing } from '../../crops/soilConditions';
import iconAsset from '../../../assets/item/device/lostEraTotem.png';

export const lostEraTotemDevices: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Lost Era Totem (' + realmToTier[realm] + ')',
      description:
        "A totem from a forgotten era that emits an archaic energy and stands tall with a peculiar form. Through it's many limbs it spreads the qi that is channeled through it, which accelerates growth and improves the yield of nearby crops. Additionally, it contains a trace power from the realm it was recovered from, acting as a supplement for crops matching it's energy.",
      icon: iconAsset,
      stacks: 1,
      rarity: 'incandescent',
      valueTier: 2,
      realm: realm,
      deviceEffects: [
        {
          type: 'universalSoil',
          soilConditions: [blazing.name],
        },
        {
          type: 'growthBoost',
          boostAmount: (index + 1) * 0.18,
        },
        {
          type: 'yieldBoost',
          boostAmount: (index + 1) * 0.18,
        },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);
