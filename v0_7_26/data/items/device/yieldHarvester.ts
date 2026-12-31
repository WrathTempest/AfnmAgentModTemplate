import { DeviceItem } from '../../../types/item';
import harvesterIcon from '../../../assets/item/devices/harvester2.png';
import { Realm, realms, realmToTier } from '../../../types';
import { deviceHarmonyUpgrade } from '../../../util/deviceHarmonyUpgrade';

export const yieldHarvesters: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Garden Eye (' + realmToTier[realm] + ')',
      description:
        'A spherical lens ringed by golden bands, its surface reflecting an eternal garden in bloom. The device watches over your plots, automatically gathering mature harvests while enriching each yield with stored vitality.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 30 - index * 2 },
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.1 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const yieldHarvestersPlus: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Garden Eye+ (' + realmToTier[realm] + ')',
      description:
        'A spherical lens ringed by golden bands, its surface reflecting an eternal garden in bloom. The device watches over your plots, automatically gathering mature harvests while enriching each yield with stored vitality.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'resplendent',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 27 - index * 2 },
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.13 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const yieldHarvestersS: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Garden Eye S (' + realmToTier[realm] + ')',
      description:
        'A spherical lens ringed by golden bands, its surface reflecting an eternal garden in bloom. The device watches over your plots, automatically gathering mature harvests while enriching each yield with stored vitality.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'incandescent',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 24 - index * 2 },
        { type: 'yieldBoost', boostAmount: (index + 1) * 0.16 },
      ],
      upgradeHarmonies: deviceHarmonyUpgrade,
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const yieldHarvesterss = [
  ...Object.values(yieldHarvesters),
  ...Object.values(yieldHarvestersPlus),
  ...Object.values(yieldHarvestersS),
];
