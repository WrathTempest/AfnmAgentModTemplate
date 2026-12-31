import { DeviceItem } from '../../../types/item';
import harvesterIcon from '../../../assets/item/devices/harvester1.png';
import { Realm, realms, realmToTier } from '../../../types';

export const spiritHarvesters: Record<Realm, DeviceItem> = realms.reduce(
  (acc, realm, index) => {
    acc[realm] = {
      kind: 'device',
      name: 'Spirit Harvester (' + realmToTier[realm] + ')',
      description:
        "Golden blades curve around a luminous sphere, their edges humming with harvesting intent. The device pulses rhythmically, drawing mature essence from nearby plants and storing it within the orb's crystalline depths.",
      icon: harvesterIcon,
      stacks: 1,
      rarity: 'resplendent',
      realm: realm,
      valueTier: 2,
      deviceEffects: [{ type: 'harvester', harvestInterval: 30 - index * 2 }],
    };
    return acc;
  },
  {} as Record<Realm, DeviceItem>,
);
