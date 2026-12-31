import { DeviceItem } from '../../../types/item';
import harvesterIcon from '../../../assets/item/devices/harvester3.png';
import { Realm, realms, realmToTier } from '../../../types';
import { deviceHarmonyUpgrade } from '../../../util/deviceHarmonyUpgrade';

export const speedHarvesters: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Verdant Sphere (' + realmToTier[realm] + ')',
      description:
        'Living leaves spiral around a luminous core held by golden bands. The sphere pulses rhythmically, automatically harvesting mature plants while flooding nearby soil with temporal essence that quickens all development.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'empowered',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 15 - index },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.1 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const speedHarvestersPlus: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Verdant Sphere+ (' + realmToTier[realm] + ')',
      description:
        'Living leaves spiral around a luminous core held by golden bands. The sphere pulses rhythmically, automatically harvesting mature plants while flooding nearby soil with temporal essence that quickens all development.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'resplendent',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 13 - index },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.13 },
      ],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const speedHarvestersS: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Verdant Sphere S (' + realmToTier[realm] + ')',
      description:
        'Living leaves spiral around a luminous core held by golden bands. The sphere pulses rhythmically, automatically harvesting mature plants while flooding nearby soil with temporal essence that quickens all development.',
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'incandescent',
      realm: realm,
      valueTier: 2,
      deviceEffects: [
        { type: 'harvester', harvestInterval: 11 - index },
        { type: 'growthBoost', boostAmount: (index + 1) * 0.16 },
      ],
      upgradeHarmonies: deviceHarmonyUpgrade,
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);

export const speedHarvesterss = [
  ...Object.values(speedHarvesters),
  ...Object.values(speedHarvestersPlus),
  ...Object.values(speedHarvestersS),
];
